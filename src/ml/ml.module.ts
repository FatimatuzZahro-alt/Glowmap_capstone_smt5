import { Module } from '@nestjs/common';
import { MlClient } from './ml-client.js';
import { StubMlClient } from './stub-ml-clients.js';
import { HttpMlClient } from './http-ml-clients.js';

@Module({
    providers: [
        StubMlClient,
        HttpMlClient,
        {
            provide: MlClient,
            // ML_API_URL terisi -> pakai layanan Python, kosong -> pakai tiruan
            useFactory: (stub: StubMlClient, http: HttpMlClient) =>
                process.env.AI_API_URL ? http : stub,
            inject: [StubMlClient, HttpMlClient],
        },
    ],
    exports: [MlClient],
})
export class MlModule {}