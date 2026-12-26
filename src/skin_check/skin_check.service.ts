import {
    Injectable, Logger, NotFoundException, BadRequestException,
    ConflictException, UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull, In, LessThan } from 'typeorm';
import { SkinCheck } from './entity/entity-skin_check.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { Product } from '../product/entity/entity-product.js';
import { ProductIngredient } from '../product/entity/entity-product-ingredients.js';
import { QuestionnaireDto } from './dto/quisioner.dto.js';
import { StorageService } from '../storage/storage.service.js';
import { MlClient } from '../ml/ml-client.js';
import { RuleEngineService } from '../rule-engine/rule-engine.service.js';
import type { Questionnaire, Recommendation } from './skin-check.constants.js';

// disclaimer wajib di hasil Cek Kulit 
const DISCLAIMER =
    'Peringatan: Hasil analisis dan rekomendasi produk pada aplikasi ini bersifat sebagai referensi pendukung perawatan kulit mandiri dan bukan merupakan diagnosis medis. Jika Anda memiliki riwayat alergi khusus/langka di luar sistem atau kondisi kulit medis tertentu, disarankan untuk tetap melakukan uji tempel (patch test) pada kulit atau berkonsultasi dengan dokter spesialis kulit (dermatolog).';

@Injectable()
export class SkinCheckService {
    findAllUsers() {
        throw new Error('Method not implemented.');
    }
    private readonly logger = new Logger(SkinCheckService.name);

    constructor(
        @InjectRepository(SkinCheck)
        private readonly skinCheckRepo: Repository<SkinCheck>,
        @InjectRepository(Profile)
        private readonly profileRepo: Repository<Profile>,
        @InjectRepository(Ingredient)
        private readonly ingredientRepo: Repository<Ingredient>,
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
        @InjectRepository(ProductIngredient)
        private readonly productIngredientRepo: Repository<ProductIngredient>,
        private readonly storageService: StorageService,
        private readonly mlClient: MlClient,
        private readonly ruleEngine: RuleEngineService,
    ) {}

    // ambil id profil dari id user yang login
    private async getProfileId(userId: string) {
        const profile = await this.profileRepo.findOne({ where: { userId } });
        if (!profile) throw new NotFoundException('Profil tidak ditemukan');
        return profile.id;
    }

    // cari Cek Kulit milik profil ini saja 
    private async findOwned(userId: string, id: string) {
        const profileId = await this.getProfileId(userId);
        const skinCheck = await this.skinCheckRepo.findOne({ where: { id, profileId } });
        if (!skinCheck) throw new NotFoundException('Cek Kulit tidak ditemukan');
        return skinCheck;
    }

    //1. Pengguna mengirim foto 
    async create(userId: string, photo: Parameters<StorageService['uploadPhoto']>[1]) {
        const profileId = await this.getProfileId(userId);
        const photoUrl = await this.storageService.uploadPhoto(profileId, photo);

        let saved: SkinCheck;
        try {
            saved = await this.skinCheckRepo.save(
                this.skinCheckRepo.create({ profileId, photoUrl, processStatus: 'processing' }),
            );
        } catch (error) {
            // insert gagal: hapus foto yang sudah terunggah supaya tidak jadi sampah
            await this.storageService.removeByUrl(photoUrl).catch(() => undefined);
            throw error;
        }

        // sengaja tanpa await: pengguna langsung diarahkan ke kuesioner
        void this.analyzePhoto(saved.id, photoUrl);

        return { id: saved.id, processStatus: saved.processStatus };
    }

    // Analisis foto di latar belakang. Gagal = status "failed", bukan crash
    private async analyzePhoto(id: string, photoUrl: string) {
        try {
            const signedUrl = await this.storageService.getSignedUrl(photoUrl);
            const result = await this.mlClient.analyzePhoto(signedUrl);
            await this.skinCheckRepo.update(id, {
                skinType: result.skinType,
                acneSeverity: result.acneSeverity,
                processStatus: 'done',
            });
        } catch (error) {
            this.logger.error(`Analisis foto gagal untuk ${id}`, error as Error);
            await this.skinCheckRepo
                .update(id, { processStatus: 'failed' })
                .catch(() => undefined);
        }
    }

    //  2. Pengguna mengisi kuesioner 
    async submitQuestionnaire(userId: string, id: string, dto: QuestionnaireDto) {
        const skinCheck = await this.findOwned(userId, id);

        // jawaban dikunci supaya data Riwayat tidak berubah di kemudian hari
        if (skinCheck.questionnaire) {
            throw new ConflictException('Kuesioner sudah pernah diisi');
        }
        // "Tidak Ada" tidak masuk akal kalau dipilih bersama alergi lain
        if (dto.allergies.includes('Tidak Ada') && dto.allergies.length > 1) {
            throw new BadRequestException('"Tidak Ada" tidak bisa dipilih bersama alergi lain');
        }

        const questionnaire: Questionnaire = {
            age: dto.age,
            sensitive: dto.sensitive,
            complaints: dto.complaints,
            // Bentuk jerawat hanya relevan kalau memilih keluhan Jerawat.
            // Selain itu backend mengisi "Umum" (aturan dokumen, mencegah error di ML)
            acneType: dto.complaints.includes('Jerawat') ? (dto.acneType ?? 'Umum') : 'Umum',
            pregnant: dto.pregnant,
            breastfeeding: dto.breastfeeding,
            allergies: dto.allergies,
        };

        skinCheck.questionnaire = questionnaire;
        await this.skinCheckRepo.save(skinCheck);

        return { id: skinCheck.id, processStatus: skinCheck.processStatus, questionnaire };
    }

    //  3. Hasil Cek Kulit 
    async getResult(userId: string, id: string) {
        const skinCheck = await this.findOwned(userId, id);

        if (!skinCheck.questionnaire) {
            throw new ConflictException('Kuesioner belum diisi');
        }
        if (skinCheck.processStatus === 'failed') {
            throw new UnprocessableEntityException('Analisis foto gagal, silakan ulangi Cek Kulit');
        }
        // AI foto belum selesai: Flutter memanggil lagi beberapa detik kemudian
        if (skinCheck.processStatus === 'processing') {
            return { status: 'processing' as const };
        }

        // dihitung sekali, setelah itu dibaca dari database
        if (!skinCheck.recommendation) {
            skinCheck.recommendation = await this.buildRecommendation(skinCheck);
            await this.skinCheckRepo.save(skinCheck);
        }

        const q = skinCheck.questionnaire;
        return {
            status: 'done' as const,
            summary: {
                // contoh: "Berminyak • Jerawat"
                headline: [skinCheck.skinType, q.complaints.includes('Jerawat') ? 'Jerawat' : null]
                    .filter(Boolean)
                    .join(' • '),
                tags: {
                    usia: q.age,
                    fokus: q.complaints.join(', '),
                    sensitif: q.sensitive ? 'Ya' : 'Tidak',
                },
                skinType: skinCheck.skinType,
                acneSeverity: skinCheck.acneSeverity,
            },
            recommendation: skinCheck.recommendation,
            // null = tes pertama. Kartu "Perbandingan Progres" muncul hanya kalau ada isinya
            previous: await this.findPrevious(skinCheck),
            disclaimer: DISCLAIMER,
        };
    }

    // ML -> Rule Engine -> katalog produk
    private async buildRecommendation(skinCheck: SkinCheck): Promise<Recommendation> {
        const q = skinCheck.questionnaire!;

        // 1) model ML memprediksi Hero Ingredients (berupa nama)
        const names = await this.mlClient.recommendIngredients({
            skinType: skinCheck.skinType!,
            acneSeverity: skinCheck.acneSeverity,
            questionnaire: q,
        });
        const candidates = names.length
            ? await this.ingredientRepo.find({ where: { name: In(names) } })
            : [];

        // 2) Rule Engine membuang bahan berisiko (alergi, hamil/menyusui)
        const { kept, removed, warnings } = this.ruleEngine.apply(candidates, q);

        // 3) cari produk katalog yang mengandung bahan tersebut dan aman
        const products = await this.findSafeProducts(kept, q);

        return {
            heroIngredients: kept.map((i) => ({
                id: i.id, name: i.name, benefit: i.benefit ?? null,
            })),
            removedIngredients: removed,
            warnings,
            products,
        };
    }

    private async findSafeProducts(kept: Ingredient[], q: Questionnaire) {
        if (kept.length === 0) return [];

        // produk mana saja yang mengandung bahan terpilih
        const links = await this.productIngredientRepo.find({
            where: { ingredientId: In(kept.map((i) => i.id)) },
            select: { productId: true },
        });
        const productIds = [...new Set(links.map((l) => l.productId))];
        if (productIds.length === 0) return [];

        // muat SEMUA bahan tiap produk, supaya produk yang
        // mengandung bahan alergen (walau bukan bahan terpilih) ikut tersaring
        const products = await this.productRepo.find({
            where: { id: In(productIds) },
            relations: { brand: true, category: true, productIngredients: { ingredient: true } },
        });

        return products
            .filter((p) =>
                !p.productIngredients.some((pi) => this.ruleEngine.removalReason(pi.ingredient, q)),
            )
            .map((p) => ({
                id: p.id, name: p.name,
                brand: p.brand.name, // sebelumnya p.brand (teks)
                imageUrl: p.imageUrl ?? null,
                category: p.category.name, // sebelumnya p.category (teks)
            }));
    }

    // Cek Kulit sebelumnya milik profil yang sama (untuk kartu perbandingan)
    private async findPrevious(current: SkinCheck) {
        const previous = await this.skinCheckRepo.findOne({
            where: {
                profileId: current.profileId,
                questionnaire: Not(IsNull()),
                processStatus: 'done',
                createdAt: LessThan(current.createdAt),
            },
            order: { createdAt: 'DESC' },
            select: { id: true, photoUrl: true, skinType: true, acneSeverity: true, createdAt: true },
        });
        if (!previous) return null;

            return {
        ...previous,
        photoUrl: previous.photoUrl
            ? await this.storageService.getSignedUrl(previous.photoUrl)
            : null,
        progressScore: null as number | null,
    };
    }

    // bagian Riwayat 

    // daftar: satu query, tanpa join, tanpa foto
    async findAll(userId: string) {
        const profileId = await this.getProfileId(userId);
        return this.skinCheckRepo.find({
            // hanya Cek Kulit yang kuesionernya sudah diisi
            where: { profileId, questionnaire: Not(IsNull()) },
            select: {
                id: true, skinType: true, acneSeverity: true,
                processStatus: true, createdAt: true,
            },
            order: { createdAt: 'DESC' },
        });
    }

    // detail read-only, tanpa photoUrl (sesuai dokumen)
    async findOne(userId: string, id: string) {
        const profileId = await this.getProfileId(userId);
        const skinCheck = await this.skinCheckRepo.findOne({
            where: { id, profileId },
            select: {
                id: true, skinType: true, acneSeverity: true, processStatus: true,
                questionnaire: true, recommendation: true, createdAt: true,
            },
        });
        if (!skinCheck) throw new NotFoundException('Cek Kulit tidak ditemukan');
        return skinCheck;
    }

    async remove(userId: string, id: string) {
        const skinCheck = await this.findOwned(userId, id);
        await this.skinCheckRepo.delete({ id: skinCheck.id });

        // foto ikut dihapus dari storage. Kalau gagal, data tetap dianggap terhapus
        if (skinCheck.photoUrl) {
            await this.storageService.removeByUrl(skinCheck.photoUrl).catch(() => undefined);
        }
        return { message: 'Cek Kulit berhasil dihapus' };
    }
}