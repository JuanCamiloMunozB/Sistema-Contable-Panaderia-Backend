import { OmitType, PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { UpdatePersonDto } from '../../../transactions/person/dto/update-person.dto';
import { CreateIncomeDto } from './create-income.dto';

export class UpdateIncomeDto extends PartialType(OmitType(CreateIncomeDto, ['person'] as const)) {
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdatePersonDto)
  person: UpdatePersonDto;
}
