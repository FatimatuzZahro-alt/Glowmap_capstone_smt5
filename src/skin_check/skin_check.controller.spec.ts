import { Test, TestingModule } from '@nestjs/testing';
import { SkinCheckController } from './skin_check.controller.js';

describe('SkinCheckController', () => {
  let controller: SkinCheckController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SkinCheckController],
    }).compile();

    controller = module.get<SkinCheckController>(SkinCheckController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
