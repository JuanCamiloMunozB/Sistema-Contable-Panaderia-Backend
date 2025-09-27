import { IsDateString, IsNumber } from 'class-validator';

export class CreateReportDto {
  @IsNumber()
  id: number;

  @IsDateString()
  date: string;

  @IsNumber()
  initialBalance: number;

  @IsNumber()
  totalCashSales: number;

  @IsNumber()
  totalCreditSales: number;

  @IsNumber()
  totalIncome: number;

  @IsNumber()
  totalExpenses: number;

  @IsNumber()
  finalBalance: number;

  @IsNumber()
  totalProfit: number;
}
