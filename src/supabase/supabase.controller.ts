import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@ApiTags('db')
@Controller('db')
export class DbController {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  @Get('ping')
  @ApiOperation({ summary: 'Ping a la BD' })
  @ApiOkResponse({
    description: 'Hora de la BD',
    schema: { example: { ok: true, now: '2025-09-30T15:40:00.000Z' } },
  })
  async ping() {
    const result: { now: string }[] = await this.ds.query('select now() as now');
    return { ok: true, now: result[0].now };
  }
}
