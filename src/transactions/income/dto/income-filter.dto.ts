import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class IncomeFilterDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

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
