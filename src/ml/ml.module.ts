import { Module } from '@nestjs/common';
import { MlClient } from './ml-client.js';
import { StubMlClient } from './stub-ml-clients.js';

@Module({
    providers: [{ provide: MlClient, useClass: StubMlClient}],
    exports: [MlClient]
})
export class MlModule {}
