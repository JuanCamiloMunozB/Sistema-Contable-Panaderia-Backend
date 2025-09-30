import { OmitType, PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { UpdatePersonDto } from '../../person/dto/update-person.dto';
import { CreateIncomeDto } from './create-income.dto';

export class UpdateIncomeDto extends PartialType(OmitType(CreateIncomeDto, ['person'] as const)) {
  @ApiProperty({ description: 'Persona asociada al ingreso', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdatePersonDto)
  person?: UpdatePersonDto;
}
