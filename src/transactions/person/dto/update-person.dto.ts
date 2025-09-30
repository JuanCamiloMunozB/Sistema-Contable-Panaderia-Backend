import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { CreatePersonDto } from './create-person.dto';

export class UpdatePersonDto extends PartialType(CreatePersonDto) {
  @ApiPropertyOptional({ description: 'Número de documento', maxLength: 15, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(15)
  documentNumber?: string;

  @ApiPropertyOptional({ description: 'Tipo de documento', required: false })
  @IsOptional()
  @IsString()
  documentType?: string;

  @ApiPropertyOptional({ description: 'Nombre de la persona', maxLength: 30, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  name?: string;
}
