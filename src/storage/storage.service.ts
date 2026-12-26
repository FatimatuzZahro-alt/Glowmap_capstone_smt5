import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';

//file ini yang nyambung ke supabase
//jadi kalau misal pindah dari layanan cukup ubah file ininya aja
@Injectable()
export class StorageService {
    private readonly client: SupabaseClient;
    private readonly bucket: string;

    constructor(config:ConfigService) {
        //getOrThrow: aplikasi bakal gagal kalau .env belum lengkap
        this.client = createClient(
            config.getOrThrow<string>('SUPABASE_URL'),
            config.getOrThrow<string>('SUPABASE_SECRET_KEY'),
            { auth: { persistSession: false } },
        );
        this.bucket = config.getOrThrow<string>('SUPABASE_BUCKET');
    }

    //Unggah foto lalu kembalikkan URL publiknya.
    //disusun per profil: <profileId>/<uuid>.jpg, nama acak supaya tidak bisa di tebak
    async uploadPhoto(profileId: string, file: Express.Multer.File) {
        const ext = file.mimetype === 'image/png' ? 'png' : 'jpg';
        const path = `${profileId}/${randomUUID()}.${ext}`;

        const { error } = await this.client.storage
            .from(this.bucket)
            .upload(path, file.buffer, { contentType: file.mimetype, upsert: false });

        if (error) {
            throw new InternalServerErrorException('Gagal mengunggah foto');
        }
        return this.client.storage.from(this.bucket).getPublicUrl(path).data.publicUrl;
    }

    // Hapus file berdasarkan URL yang tersimpan di database
    async removeByUrl(url: string) {
        const marker = `/${this.bucket}/`;
        const index = url.indexOf(marker);
        if (index === -1) return;

        const path = url.slice(index + marker.length);
        await this.client.storage.from(this.bucket).remove([path]);
    }

    // Ubah URL yang tersimpan di database menjadi link sementara
    async getSignedUrl(url: string, expiresIn = 3600): Promise<string> {
        const marker = `/${this.bucket}/`;
        const index = url.indexOf(marker);
        if (index === -1) return url;

        const path = url.slice(index + marker.length);
        const { data, error } = await this.client.storage
            .from(this.bucket)
            .createSignedUrl(path, expiresIn); // detik, 3600 = 1 jam

        if (error) {
            throw new InternalServerErrorException('Gagal membuat link foto');
        }
        return data.signedUrl;
    }
}
