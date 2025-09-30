import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class DateRangeDto {
  @ApiProperty({ description: 'Fecha de inicio del rango', type: String, format: 'date' })
  @IsDate()
  @Type(() => Date)
  from: Date;

  @ApiProperty({ description: 'Fecha de fin del rango', type: String, format: 'date' })
  @IsDate()
  @Type(() => Date)
  to: Date;
}
