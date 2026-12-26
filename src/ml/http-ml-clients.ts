//disini untuk mengirim permintaan layanan ke phyton
import { Injectable } from '@nestjs/common';
import { MlClient } from './ml-client.js';
import type { PhotoAnalysis, RecommendInput } from './ml-client.js';
import { StubMlClient } from './stub-ml-clients.js';
import { buildMlRequest } from './ml-mapping.js';
import { SKIN_TYPES, type SkinType } from '../skin_check/skin-check.constants.js';

@Injectable()
export class HttpMlClient extends MlClient {
    constructor(private readonly stub: StubMlClient) {
        super();
    }

    // model citra: foto dikirim ke server AI
async analyzePhoto(photoUrl: string): Promise<PhotoAnalysis> {
    const photoRes = await fetch(photoUrl);
    if (!photoRes.ok) {
        throw new Error(`Gagal mengambil foto ${photoRes.status}`);
    }

    const form = new FormData();
    form.append('files', await photoRes.blob(), 'foto.jpg');

    // jangan isi Content-Type, fetch mengaturnya sendiri untuk FormData
    const res = await fetch(`${process.env.AI_API_URL}/api/analisis-foto`, {
        method: 'POST',
        headers: {
            'x-api-key': process.env.AI_API_KEY ?? '',
            'ngrok-skip-browser-warning': 'true',
        },
        body: form,
        signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
        throw new Error(`ML service error ${res.status}: ${await res.text()}`);
    }

    const data = (await res.json()) as {
        foto_skin_type: SkinType | null;
        level_jerawat: string;
    };
    console.log('Analisis foto AI:', data);

    if (!data.foto_skin_type || !SKIN_TYPES.includes(data.foto_skin_type)) {
        throw new Error('AI tidak bisa menentukan tipe kulit dari foto');
    }

    // "sedang" -> "Sedang"
    const level = data.level_jerawat;
    return {
        skinType: data.foto_skin_type,
        acneSeverity: level.charAt(0).toUpperCase() + level.slice(1),
    };
}

    async recommendIngredients(input: RecommendInput): Promise<string[]> {
    const body = buildMlRequest(input.skinType, input.questionnaire);

    const res = await fetch(`${process.env.AI_API_URL}/api/cek-kulit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': process.env.AI_API_KEY ?? '',
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
        throw new Error(`ML service error ${res.status}: ${await res.text()}`);
    }

    const data = (await res.json()) as { bahan_aktif: { bahan: string }[] };
    console.log('Jawaban AI:', data.bahan_aktif.map((b) => b.bahan));
    return data.bahan_aktif.map((b) => b.bahan);
}
}