import { Injectable } from '@nestjs/common';
import { MlClient, PhotoAnalysis, RecommendInput } from './ml-client.js';

@Injectable()
export class StubMlClient extends MlClient {
    async analyzePhoto(_photoUrl: string): Promise<PhotoAnalysis> {
        // jeda 3 detik meniru proses AI di latar belakang
        await new Promise((resolve) => setTimeout(resolve, 3000));
        // label tingkat jerawat ini placeholder, samakan dengan output model tim
        return { skinType: 'Berminyak', acneSeverity: 'Sedang' };
    }

    async recommendIngredients(_input: RecommendInput): Promise<string[]> {
        // nama harus persis sama dengan kolom name di tabel ingredients (hasil seed)
        return ['Niacinamide', 'Salicylic Acid'];
    }
}