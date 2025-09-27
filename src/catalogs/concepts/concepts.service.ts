import { Injectable } from '@nestjs/common';
import { ExpenseConcept } from './entities/expense-concept.entity';
import { IncomeConcept } from './entities/income-concept.entity';

@Injectable()
export class ConceptsService {
  /**
   * Gets all expense concepts
   * @returns Array of expense concepts
   */
  async findAllExpenseConcepts(): Promise<ExpenseConcept[]> {
    throw new Error('Not implemented');
  }

  /**
   * Gets an expense concept by code
   * @param code Expense concept code
   * @returns Expense concept
   */
  async findExpenseConceptByCode(code: number): Promise<ExpenseConcept> {
    throw new Error('Not implemented');
  }

  /**
   * Gets all income concepts
   * @returns Array of income concepts
   */
  async findAllIncomeConcepts(): Promise<IncomeConcept[]> {
    throw new Error('Not implemented');
  }

  /**
   * Gets an income concept by code
   * @param code Income concept code
   * @returns Income concept
   */
  async findIncomeConceptByCode(code: number): Promise<IncomeConcept> {
    throw new Error('Not implemented');
  }
}
