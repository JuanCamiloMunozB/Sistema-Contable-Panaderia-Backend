import { OmitType, PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { UpdatePersonDto } from '../../person/dto/update-person.dto';
import { CreateExpenseDto } from './create-expense.dto';

export class UpdateExpenseDto extends PartialType(OmitType(CreateExpenseDto, ['person'] as const)) {
  @ApiProperty({ description: 'Persona asociada al gasto', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdatePersonDto)
  person: UpdatePersonDto;
}
