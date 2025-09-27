import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class ExpenseFilterDto extends PaginationDto {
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
  expenseConceptCode?: number;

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
