import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber } from 'class-validator';

export class ExcelProcessResultDto {
  @ApiProperty({ description: 'Cantidad de filas analizadas' })
  @IsNumber()
  parsedCount: number;

  @ApiProperty({ description: 'Cantidad de filas con errores' })
  @IsArray()
  rows: any[];
}
