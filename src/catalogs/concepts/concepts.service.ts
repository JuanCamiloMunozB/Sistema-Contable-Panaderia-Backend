import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpenseConcept } from './entities/expense-concept.entity';
import { IncomeConcept } from './entities/income-concept.entity';

@Injectable()
export class ConceptsService {
  constructor(
    @InjectRepository(ExpenseConcept)
    private expenseConceptRepository: Repository<ExpenseConcept>,
    @InjectRepository(IncomeConcept)
    private incomeConceptRepository: Repository<IncomeConcept>
  ) {}
  /**
   * Gets all expense concepts
   * @returns Array of expense concepts
   */
  async findAllExpenseConcepts(): Promise<ExpenseConcept[]> {
    return await this.expenseConceptRepository.find();
  }

  /**
   * Gets an expense concept by code
   * @param code Expense concept code
   * @returns Expense concept
   */
  async findExpenseConceptByCode(code: number): Promise<ExpenseConcept> {
    const concept = await this.expenseConceptRepository.findOne({ where: { code } });
    if (!concept) {
      throw new NotFoundException('Expense concept not found');
    }
    return concept;
  }

  /**
   * Gets all income concepts
   * @returns Array of income concepts
   */
  async findAllIncomeConcepts(): Promise<IncomeConcept[]> {
    return await this.incomeConceptRepository.find();
  }

  /**
   * Gets an income concept by code
   * @param code Income concept code
   * @returns Income concept
   */
  async findIncomeConceptByCode(code: number): Promise<IncomeConcept> {
    const concept = await this.incomeConceptRepository.findOne({ where: { code } });
    if (!concept) {
      throw new NotFoundException('Income concept not found');
    }
    return concept;
  }
}
