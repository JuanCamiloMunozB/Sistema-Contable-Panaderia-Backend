import { Module } from '@nestjs/common';
import { ExpenseModule } from './expense/expense.module';
import { IncomeModule } from './income/income.module';

@Module({
  imports: [IncomeModule, ExpenseModule],
})
export class TransactionsModule {}
