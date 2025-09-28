import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindOptionsWhere,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import * as XLSX from 'xlsx';
import { ConceptsService } from '../../catalogs/concepts/concepts.service';
import { PaymentsService } from '../../catalogs/payments/payments.service';
import { DateRangeDto } from '../../common/dto/date-range.dto';
import { ImportResultDto } from '../../common/dto/import-result.dto';
import { PagedResultDto } from '../../common/dto/paged-result.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

import { UserService } from '../../core/user/user.service';
import { PersonService } from '../person/person.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseFilterDto } from './dto/expense-filter.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Expense } from './entities/expense.entity';
import { ExcelRow } from './types/excel-row.type';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
    private readonly personService: PersonService,
    private readonly conceptsService: ConceptsService,
    private readonly paymentsService: PaymentsService,
    private readonly userService: UserService
  ) {}

  /**
   * Creates a new expense record
   * @param dto Expense creation data
   * @param userId User ID performing the operation
   * @returns The created expense
   */
  async create(dto: CreateExpenseDto, userId: number): Promise<Expense> {
    // Check for duplicate expense
    await this.checkDuplicateExpense(dto, userId);

    const person = dto.person ? await this.personService.findOrCreate(dto.person) : undefined;
    const expenseConcept = await this.conceptsService.findExpenseConceptByCode(
      dto.expenseConceptCode
    );
    const paymentMethod = await this.paymentsService.findMethodByCode(dto.paymentMethodCode);
    const paymentType = await this.paymentsService.findTypeByCode(dto.paymentTypeCode);
    const user = await this.userService.getUserById(userId);

    const expense = this.expenseRepository.create({
      ...dto,
      person,
      expenseConcept,
      paymentMethod,
      paymentType,
      user,
    });

    return this.expenseRepository.save(expense);
  }

  /**
   * Finds all expenses with filtering and pagination
   * @param filter Filter criteria
   * @param pagination Pagination options
   * @returns Paginated expense list
   */
  async findAll(
    filter: ExpenseFilterDto,
    pagination: PaginationDto
  ): Promise<PagedResultDto<Expense>> {
    const page = Math.max(1, pagination.page ?? 1);
    const size = Math.min(100, Math.max(1, pagination.size ?? 10));

    const whereConditions = this.buildWhereConditions(filter);

    const [data, total] = await this.expenseRepository.findAndCount({
      where: whereConditions,
      relations: {
        person: true,
        expenseConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
      order: {
        date: 'DESC',
        id: 'DESC',
      },
      skip: (page - 1) * size,
      take: size,
    });

    return {
      data,
      total,
      page,
      size,
    };
  }

  /**
   * Builds where conditions for filtering expenses
   * @param filter Filter criteria
   * @returns Array of where conditions
   */
  private buildWhereConditions(filter: ExpenseFilterDto): FindOptionsWhere<Expense>[] {
    const { dateFrom, dateTo, search, ...restFilter } = filter;

    // Build base conditions using object destructuring and conditional assignment
    const baseConditions: FindOptionsWhere<Expense> = {
      // Date conditions - now using Date objects directly
      ...(dateFrom && dateTo && { date: Between(dateFrom, dateTo) }),
      ...(dateFrom && !dateTo && { date: MoreThanOrEqual(dateFrom) }),
      ...(dateTo && !dateFrom && { date: LessThanOrEqual(dateTo) }),

      // Entity conditions
      ...(restFilter.userId && { user: { id: restFilter.userId } }),
      ...(restFilter.expenseConceptCode && {
        expenseConcept: { code: restFilter.expenseConceptCode },
      }),
      ...(restFilter.paymentMethodCode && {
        paymentMethod: { code: restFilter.paymentMethodCode },
      }),
      ...(restFilter.paymentTypeCode && {
        paymentType: { code: restFilter.paymentTypeCode },
      }),
      ...(restFilter.personDocumentNumber && {
        person: { documentNumber: restFilter.personDocumentNumber },
      }),
    };

    // Handle search with OR conditions
    if (search) {
      const searchPattern = ILike(`%${search}%`);
      return [
        { ...baseConditions, additionalDetail: searchPattern },
        { ...baseConditions, person: { name: searchPattern } },
      ];
    }

    return [baseConditions];
  }

  /**
   * Finds a single expense by ID
   * @param id Expense ID
   * @returns The expense
   */
  async findOne(id: number): Promise<Expense> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: {
        person: true,
        expenseConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
    });

    if (!expense) {
      throw new NotFoundException('Expense not found');
    }

    return expense;
  }

  /**
   * Updates an expense record
   * @param id Expense ID
   * @param dto Expense update data
   * @returns The updated expense
   */
  async update(id: number, dto: UpdateExpenseDto): Promise<Expense> {
    const expense = await this.findOne(id);

    // Manejo de persona
    if (dto.person) {
      const { documentNumber, documentType, name } = dto.person;
      const existingDoc = expense.person?.documentNumber;

      if (!documentNumber) {
        throw new BadRequestException('Person documentNumber is required');
      }

      if (existingDoc && documentNumber === existingDoc) {
        // Actualizar persona existente
        expense.person = await this.personService.updatePersonIfNeeded(existingDoc, dto.person);
      } else {
        // Crear o asociar nueva persona
        if (!documentType) {
          throw new BadRequestException('Person documentType is required to create a new person');
        }
        if (!name) {
          throw new BadRequestException('Person name is required to create a new person');
        }
        expense.person = await this.personService.findOrCreate({
          documentNumber,
          documentType,
          name,
        });
      }
    }

    if (dto.expenseConceptCode) {
      expense.expenseConcept = await this.conceptsService.findExpenseConceptByCode(
        dto.expenseConceptCode
      );
    }
    if (dto.paymentMethodCode) {
      expense.paymentMethod = await this.paymentsService.findMethodByCode(dto.paymentMethodCode);
    }
    if (dto.paymentTypeCode) {
      expense.paymentType = await this.paymentsService.findTypeByCode(dto.paymentTypeCode);
    }

    // Actualización de campos restantes
    Object.assign(expense, dto);
    return this.expenseRepository.save(expense);
  }

  /**
   * Removes an expense record
   * @param id Expense ID
   */
  async remove(id: number): Promise<void> {
    const result = await this.expenseRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Expense not found');
    }
  }

  /**
   * Imports expenses from Excel file
   * @param fileBuffer Excel file buffer
   * @param performedById User ID performing the import
   * @returns Import result
   */
  async importFromExcel(
    fileBuffer: Buffer,
    performedById: number
  ): Promise<ImportResultDto<Expense>> {
    if (!fileBuffer) throw new BadRequestException('File buffer is required');

    const wb = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json<ExcelRow>(wb.Sheets[sheetName] || {}, { defval: '' });

    const importResult: ImportResultDto<Expense> = {
      created: 0,
      skipped: 0,
      errors: [],
      entities: [],
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 2; // Excel rows start from 1, plus header row

      try {
        // Validate required fields
        if (
          !row.date ||
          !row.amount ||
          !row.expenseConcept?.code ||
          !row.paymentMethod?.code ||
          !row.paymentType?.code
        ) {
          importResult.errors.push({
            row: rowNumber,
            reason:
              'Missing required fields: date, amount, expenseConcept.code, paymentMethod.code, or paymentType.code',
          });
          importResult.skipped++;
          continue;
        }

        // Validate date - should be a Date object and not in the future
        if (!(row.date instanceof Date)) {
          importResult.errors.push({
            row: rowNumber,
            reason: 'Invalid date format - must be a Date object',
          });
          importResult.skipped++;
          continue;
        }

        if (row.date > new Date()) {
          importResult.errors.push({
            row: rowNumber,
            reason: 'Transaction date cannot be in the future',
          });
          importResult.skipped++;
          continue;
        }

        // Validate person data if provided
        if (
          row.person &&
          (!row.person.documentNumber || !row.person.documentType || !row.person.name)
        ) {
          importResult.errors.push({
            row: rowNumber,
            reason: 'Person data incomplete: documentNumber, documentType, and name are required',
          });
          importResult.skipped++;
          continue;
        }

        // Parse numeric values
        const value = Number(row.amount);
        const expenseConceptCode = Number(row.expenseConcept.code);
        const paymentMethodCode = Number(row.paymentMethod.code);
        const paymentTypeCode = Number(row.paymentType.code);

        // Validate numeric fields
        if (isNaN(value) || value <= 0 || value > 99999999.99) {
          importResult.errors.push({
            row: rowNumber,
            reason: 'Amount must be a positive number and not exceed 99,999,999.99',
          });
          importResult.skipped++;
          continue;
        }

        if (isNaN(expenseConceptCode) || isNaN(paymentMethodCode) || isNaN(paymentTypeCode)) {
          importResult.errors.push({
            row: rowNumber,
            reason:
              'Concept code, payment method code, and payment type code must be valid numbers',
          });
          importResult.skipped++;
          continue;
        }

        // Create the expense directly using the parsed data
        const person = row.person
          ? await this.personService.findOrCreate({
              documentNumber: String(row.person.documentNumber),
              documentType: String(row.person.documentType),
              name: String(row.person.name),
            })
          : undefined;

        // Check for duplicate expenses
        const duplicateCheck: CreateExpenseDto = {
          value,
          date: row.date, // Use the validated Date object
          expenseConceptCode,
          paymentMethodCode,
          paymentTypeCode,
          additionalDetail: row.additionalDetail || undefined,
          person: person
            ? {
                documentNumber: person.documentNumber,
                documentType: person.documentType,
                name: person.name,
              }
            : undefined,
        };

        try {
          await this.checkDuplicateExpense(duplicateCheck, performedById);
        } catch (validationError) {
          importResult.errors.push({
            row: rowNumber,
            reason:
              validationError instanceof Error ? validationError.message : 'Validation failed',
          });
          importResult.skipped++;
          continue;
        }

        // Use the existing create() method to avoid repeating entity lookups and saves
        const createDto: CreateExpenseDto = {
          value,
          additionalDetail: row.additionalDetail || undefined,
          date: row.date, // Use the validated Date object
          // Pass minimal person info so create() will findOrCreate as needed
          person: person
            ? {
                documentNumber: person.documentNumber,
                documentType: person.documentType,
                name: person.name,
              }
            : undefined,
          expenseConceptCode,
          paymentMethodCode,
          paymentTypeCode,
        };

        const savedExpense = await this.create(createDto, performedById);
        if (importResult.entities) {
          importResult.entities.push(savedExpense);
        }
        importResult.created++;
      } catch (error) {
        importResult.errors.push({
          row: rowNumber,
          reason: error instanceof Error ? error.message : 'Unknown error occurred',
        });
        importResult.skipped++;
      }
    }

    return importResult;
  }

  /**
   * Summarizes expenses for a specific date
   * @param date Date object
   * @returns Expense summary with breakdown by concept
   */
  async summarizeExpensesForDate(
    date: Date
  ): Promise<{ totalExpense: number; breakdownByConcept: Record<number, number> }> {
    // Set date to start of day to ensure we get all expenses for that date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const expenses = await this.expenseRepository.find({
      where: {
        date: startOfDay,
      },
    });

    const totalExpense = expenses.reduce((sum, expense) => sum + expense.value, 0);
    const breakdownByConcept = expenses.reduce(
      (acc, expense) => {
        acc[expense.expenseConcept.code] = (acc[expense.expenseConcept.code] || 0) + expense.value;
        return acc;
      },
      {} as Record<number, number>
    );

    return { totalExpense, breakdownByConcept };
  }

  /**
   * Lists expenses by user within date range
   * @param userId User ID
   * @param range Date range with Date objects
   * @returns Array of expenses
   */
  async listByUser(userId: number, range: DateRangeDto): Promise<Expense[]> {
    const whereConditions: FindOptionsWhere<Expense> = {
      user: { id: userId },
      date: Between(range.from, range.to),
    };
    return this.expenseRepository.find({
      where: whereConditions,
      relations: {
        person: true,
        expenseConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
      order: { date: 'DESC', id: 'DESC' },
    });
  }

  /**
   * Checks for duplicate expenses to prevent double entries
   * @param dto Expense data
   * @param userId User ID
   */
  private async checkDuplicateExpense(dto: CreateExpenseDto, userId: number): Promise<void> {
    // Set date to start of day for comparison
    const dateStartOfDay = new Date(dto.date);
    dateStartOfDay.setHours(0, 0, 0, 0);

    const existingExpense = await this.expenseRepository.findOne({
      where: {
        value: dto.value,
        date: dateStartOfDay,
        user: { id: userId },
        expenseConcept: { code: dto.expenseConceptCode },
      },
    });

    if (existingExpense) {
      throw new BadRequestException(
        'A similar expense with the same amount, date, user, and concept already exists'
      );
    }
  }
}
