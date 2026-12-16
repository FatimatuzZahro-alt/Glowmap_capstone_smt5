import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesProductController } from './categories_product.controller.js';

describe('CategoriesProductController', () => {
  let controller: CategoriesProductController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesProductController],
    }).compile();

    controller = module.get<CategoriesProductController>(CategoriesProductController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
