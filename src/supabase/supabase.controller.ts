import { Controller, Get } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Controller('db')
export class DbController {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  @Get('ping')
  async ping() {
    const result: { now: string }[] = await this.ds.query('select now() as now');
    return { ok: true, now: result[0].now };
  }
}
