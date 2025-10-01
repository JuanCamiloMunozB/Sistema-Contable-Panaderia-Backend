import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

export async function createHttpApp(
  metadata: Parameters<typeof Test.createTestingModule>[0],
  overrides?: (m: TestingModule) => Promise<void> | void
): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule(metadata).compile();

  if (overrides) await overrides(moduleRef);

  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
}
