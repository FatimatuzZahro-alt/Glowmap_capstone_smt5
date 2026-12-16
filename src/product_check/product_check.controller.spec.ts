import { Test, TestingModule } from '@nestjs/testing';
import { ProductCheckController } from './product_check.controller.js';

describe('ProductCheckController', () => {
  let controller: ProductCheckController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductCheckController],
    }).compile();

    controller = module.get<ProductCheckController>(ProductCheckController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
