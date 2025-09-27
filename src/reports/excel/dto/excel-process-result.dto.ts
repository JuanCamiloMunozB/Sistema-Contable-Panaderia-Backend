import { IsArray, IsNumber } from 'class-validator';

export class ExcelProcessResultDto {
  @IsNumber()
  parsedCount: number;

  @IsArray()
  rows: any[];
}
