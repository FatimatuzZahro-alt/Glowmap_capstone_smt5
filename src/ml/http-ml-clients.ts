//disini untuk mengirim permintaan layanan ke phyton
import { Injectable } from '@nestjs/common';
import { MlClient } from './ml-client.js';
import type { PhotoAnalysis, RecommendInput } from './ml-client.js';
import { StubMlClient } from './stub-ml-clients.js';
import { buildMlRequest } from './ml-mapping.js';

@Injectable()
export class HttpMlClient extends MlClient {
    constructor(private readonly stub: StubMlClient) {
        super();
    }

    // model citra belum tersedia -> sementara pakai tiruan
    analyzePhoto(photoUrl: string): Promise<PhotoAnalysis> {
        return this.stub.analyzePhoto(photoUrl);
    }

    async recommendIngredients(input: RecommendInput): Promise<string[]> {
        const body = buildMlRequest(input.skinType, input.questionnaire);

        // semua keluhan di luar jangkauan model (mis. hanya Kemerahan / Mata Panda)
        if (body.cases.length === 0) return [];

        const res = await fetch(`${process.env.ML_API_URL}/recommend`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(10_000),
        });
        if (!res.ok) {
            throw new Error(`ML service error ${res.status}`);
        }

        const data = (await res.json()) as { ingredients: { name: string }[] };
        return data.ingredients.map((i) => i.name);
    }
}