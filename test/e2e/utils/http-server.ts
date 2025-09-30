import { INestApplication } from '@nestjs/common';
import type { Server } from 'http';

export function httpServer(app: INestApplication): Server {
  // getHttpServer() viene como any, lo fijamos a Server sin usar `any`
  return app.getHttpServer() as unknown as Server;
}
