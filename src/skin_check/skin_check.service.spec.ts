import { Test, TestingModule } from '@nestjs/testing';
import { SkinCheckService } from './skin_check.service.js';

describe('SkinCheckService', () => {
  let service: SkinCheckService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SkinCheckService],
    }).compile();

    service = module.get<SkinCheckService>(SkinCheckService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
