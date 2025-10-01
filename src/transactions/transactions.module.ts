import { Module } from '@nestjs/common';
import { ExpenseModule } from './expense/expense.module';
import { IncomeModule } from './income/income.module';

@Module({
  imports: [IncomeModule, ExpenseModule],
  exports: [IncomeModule, ExpenseModule],
})
export class TransactionsModule {}
