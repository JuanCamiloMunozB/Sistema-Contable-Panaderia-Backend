import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';

export class PaginationDto {
  @ApiProperty({ required: false, description: 'Número de página (comienza en 1)', example: 1 })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiProperty({ required: false, description: 'Tamaño de página', example: 10 })
  @IsOptional()
  @IsNumber()
  size?: number;
}
