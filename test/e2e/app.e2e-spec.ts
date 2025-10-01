import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppController } from '../../src/app.controller';
import { AppService } from '../../src/app.service';
import { httpServer } from './utils/http-server';
import { createHttpApp } from './utils/test-app.factory';

describe('[E2E] Root', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createHttpApp({
      controllers: [AppController],
      providers: [AppService],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / -> Hello World!', () => {
    return request(httpServer(app)).get('/').expect(200).expect('Hello World!');
  });
});
