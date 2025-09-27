import { PartialType } from '@nestjs/mapped-types';
import { IsDateString, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { CreateIncomeDto } from './create-income.dto';

export class UpdateIncomeDto extends PartialType(CreateIncomeDto) {
  @IsOptional()
  @IsNumber()
  value?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  additionalDetail?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  personDocumentNumber?: string;

  @IsOptional()
  @IsNumber()
  paymentMethodCode?: number;

  @IsOptional()
  @IsNumber()
  paymentTypeCode?: number;

  @IsOptional()
  @IsNumber()
  incomeConceptCode?: number;
}
