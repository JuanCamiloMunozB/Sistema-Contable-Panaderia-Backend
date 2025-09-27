import { PartialType } from '@nestjs/mapped-types';
import { IsDateString, IsNumber, IsOptional } from 'class-validator';
import { CreateReportDto } from './create-daily-summary.dto';

export class UpdateReportDto extends PartialType(CreateReportDto) {
  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsNumber()
  initialBalance?: number;

  @IsOptional()
  @IsNumber()
  totalCashSales?: number;

  @IsOptional()
  @IsNumber()
  totalCreditSales?: number;

  @IsOptional()
  @IsNumber()
  totalIncome?: number;

  @IsOptional()
  @IsNumber()
  totalExpenses?: number;

  @IsOptional()
  @IsNumber()
  finalBalance?: number;

  @IsOptional()
  @IsNumber()
  totalProfit?: number;
}
