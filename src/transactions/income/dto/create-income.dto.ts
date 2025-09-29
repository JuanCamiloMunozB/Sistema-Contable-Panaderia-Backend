import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { CreatePersonDto } from '../../../transactions/person/dto/create-person.dto';

export class CreateIncomeDto {
  @IsNumber()
  value: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  additionalDetail?: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePersonDto)
  person: CreatePersonDto;

  @IsNumber()
  paymentMethodCode: number;

  @IsNumber()
  paymentTypeCode: number;

  @IsNumber()
  incomeConceptCode: number;

  @IsNumber()
  userId: number;
}
