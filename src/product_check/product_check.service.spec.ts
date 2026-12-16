import { Test, TestingModule } from '@nestjs/testing';
import { ProductCheckService } from './product_check.service.js';

describe('ProductCheckService', () => {
  let service: ProductCheckService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductCheckService],
    }).compile();

    service = module.get<ProductCheckService>(ProductCheckService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
