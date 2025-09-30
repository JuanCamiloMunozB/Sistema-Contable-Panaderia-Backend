import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePersonDto {
  @ApiPropertyOptional({ description: 'Número de documento', maxLength: 15 })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  @IsNotEmpty()
  documentNumber?: string;

  @ApiPropertyOptional({ description: 'Tipo de documento' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  documentType?: string;

  @ApiPropertyOptional({ description: 'Nombre de la persona', maxLength: 30 })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsNotEmpty()
  name?: string;
}
