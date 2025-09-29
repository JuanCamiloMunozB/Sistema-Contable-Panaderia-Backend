import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class IncomeFilterDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateFrom?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateTo?: Date;

  @IsOptional()
  @IsNumber()
  userId?: number;

  @IsOptional()
  @IsNumber()
  incomeConceptCode?: number;

  @IsOptional()
  @IsNumber()
  paymentMethodCode?: number;

  @IsOptional()
  @IsNumber()
  paymentTypeCode?: number;

  @IsOptional()
  @IsString()
  personDocumentNumber?: string;
}
