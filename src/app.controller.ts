import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('root')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Ping básico' })
  @ApiOkResponse({ description: 'Devuelve "Hello World!"', schema: { example: 'Hello World!' } })
  getHello(): string {
    return this.appService.getHello();
  }
}
