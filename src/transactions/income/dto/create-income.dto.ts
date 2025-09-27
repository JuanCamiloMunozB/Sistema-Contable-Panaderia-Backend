import { IsDateString, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateIncomeDto {
  @IsNumber()
  id: number;

  @IsNumber()
  value: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  additionalDetail?: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  personDocumentNumber?: string;

  @IsNumber()
  paymentMethodCode: number;

  @IsNumber()
  paymentTypeCode: number;

  @IsNumber()
  incomeConceptCode: number;

  @IsNumber()
  userId: number;
}
