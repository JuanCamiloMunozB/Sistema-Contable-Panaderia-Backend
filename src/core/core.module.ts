import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DbController } from './db.controller';
import { UserModule } from './user/user.module';

@Module({
  imports: [AuthModule, UserModule],
  controllers: [DbController],
})
export class CoreModule {}
