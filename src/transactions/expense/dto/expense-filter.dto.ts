import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class ExpenseFilterDto extends PaginationDto {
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
