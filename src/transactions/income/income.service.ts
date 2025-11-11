import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindOptionsWhere,
  ILike,
  IsNull,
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
import { UserService } from '../../core/user/user.service';
import { PersonService } from '../person/person.service';
import { CreateIncomeDto } from './dto/create-income.dto';
import { IncomeFilterDto } from './dto/income-filter.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { Income } from './entities/income.entity';
import { ExcelRow } from './types/excel-row.type';

@Injectable()
export class IncomeService {
  constructor(
    @InjectRepository(Income)
    private readonly incomeRepository: Repository<Income>,
    private readonly personService: PersonService,
    private readonly conceptsService: ConceptsService,
    private readonly paymentsService: PaymentsService,
    private readonly userService: UserService
  ) {}

  /**
   * Creates a new income record
   * @param dto Income creation data
   * @param userId User ID performing the operation
   * @returns The created income
   */
  async create(dto: CreateIncomeDto, userId: number): Promise<Income> {
    // Check for duplicate income
    await this.checkDuplicateIncome(dto, userId);

    const person = dto.person ? await this.personService.findOrCreate(dto.person) : undefined;
    const incomeConcept = await this.conceptsService.findIncomeConceptByCode(dto.incomeConceptCode);
    const paymentMethod = await this.paymentsService.findMethodByCode(dto.paymentMethodCode);
    const paymentType = await this.paymentsService.findTypeByCode(dto.paymentTypeCode);
    const user = await this.userService.getUserById(userId);

    const income = this.incomeRepository.create({
      ...dto,
      person,
      incomeConcept,
      paymentMethod,
      paymentType,
      user,
    });

    const savedIncome = await this.incomeRepository.save(income);

    // Return the income with limited user information
    return this.findOne(savedIncome.id);
  }

  /**
   * Finds all incomes with filtering and pagination
   * @param filter Filter criteria
   * @returns Paginated income list
   */
  async findAll(filter: IncomeFilterDto): Promise<PagedResultDto<Income>> {
    const page = Math.max(1, filter.page ?? 1);
    const size = Math.min(100, Math.max(1, filter.size ?? 10));

    const whereConditions = this.buildWhereConditions(filter);

    const [data, total] = await this.incomeRepository.findAndCount({
      where: whereConditions,
      relations: {
        person: true,
        incomeConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
      select: {
        id: true,
        value: true,
        additionalDetail: true,
        date: true,
        person: {
          documentNumber: true,
          documentType: true,
          name: true,
        },
        incomeConcept: {
          code: true,
          description: true,
        },
        paymentMethod: {
          code: true,
          description: true,
        },
        paymentType: {
          code: true,
          description: true,
        },
        user: {
          id: true,
          name: true,
          lastName: true,
        },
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
   * Builds where conditions for filtering incomes
   * @param filter Filter criteria
   * @returns Array of where conditions
   */
  private buildWhereConditions(filter: IncomeFilterDto): FindOptionsWhere<Income>[] {
    const { dateFrom, dateTo, search, ...restFilter } = filter;

    // Build base conditions using object destructuring and conditional assignment
    const baseConditions: FindOptionsWhere<Income> = {
      // Date conditions - now using Date objects directly
      ...(dateFrom && dateTo && { date: Between(dateFrom, dateTo) }),
      ...(dateFrom && !dateTo && { date: MoreThanOrEqual(dateFrom) }),
      ...(dateTo && !dateFrom && { date: LessThanOrEqual(dateTo) }),

      // Entity conditions
      ...(restFilter.userId && { user: { id: restFilter.userId } }),
      ...(restFilter.incomeConceptCode && {
        incomeConcept: { code: restFilter.incomeConceptCode },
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
   * Finds a single income by ID
   * @param id Income ID
   * @returns The income
   */
  async findOne(id: number): Promise<Income> {
    const income = await this.incomeRepository.findOne({
      where: { id },
      relations: {
        person: true,
        incomeConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
      select: {
        id: true,
        value: true,
        additionalDetail: true,
        date: true,
        person: {
          documentNumber: true,
          documentType: true,
          name: true,
        },
        incomeConcept: {
          code: true,
          description: true,
        },
        paymentMethod: {
          code: true,
          description: true,
        },
        paymentType: {
          code: true,
          description: true,
        },
        user: {
          id: true,
          name: true,
          lastName: true,
        },
      },
    });

    if (!income) {
      throw new NotFoundException('Income not found');
    }

    return income;
  }

  /**
   * Updates an income record
   * @param id Income ID
   * @param dto Income update data
   * @returns The updated income
   */
  async update(id: number, dto: UpdateIncomeDto): Promise<Income> {
    const income = await this.findOne(id);

    // Manejo de persona
    if (dto.person) {
      const { documentNumber, documentType, name } = dto.person;
      const existingDoc = income.person?.documentNumber;

      if (!documentNumber) {
        throw new BadRequestException('Person documentNumber is required');
      }

      if (existingDoc && documentNumber === existingDoc) {
        // Actualizar persona existente
        income.person = await this.personService.updatePersonIfNeeded(existingDoc, dto.person);
      } else {
        // Crear o asociar nueva persona
        if (!documentType) {
          throw new BadRequestException('Person documentType is required to create a new person');
        }
        if (!name) {
          throw new BadRequestException('Person name is required to create a new person');
        }
        income.person = await this.personService.findOrCreate({
          documentNumber,
          documentType,
          name,
        });
      }
    } else {
      // Si no se proporciona persona en el DTO, desvincularla
      await this.incomeRepository
        .createQueryBuilder()
        .update(Income)
        .set({ person: () => 'NULL' })
        .where('id = :id', { id: income.id })
        .execute();
      income.person = null;
    }

    if (dto.incomeConceptCode) {
      income.incomeConcept = await this.conceptsService.findIncomeConceptByCode(
        dto.incomeConceptCode
      );
    }
    if (dto.paymentMethodCode) {
      income.paymentMethod = await this.paymentsService.findMethodByCode(dto.paymentMethodCode);
    }
    if (dto.paymentTypeCode) {
      income.paymentType = await this.paymentsService.findTypeByCode(dto.paymentTypeCode);
    }

    // Actualización de campos restantes
    Object.assign(income, dto);
    return this.incomeRepository.save(income);
  }

  /**
   * Removes an income record
   * @param id Income ID
   */
  async remove(id: number): Promise<void> {
    const result = await this.incomeRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Income not found');
    }
  }

  /**
   * Imports incomes from Excel file
   * @param fileBuffer Excel file buffer
   * @param performedById User ID performing the import
   * @returns Import result
   */
  async importFromExcel(
    fileBuffer: Buffer,
    performedById: number
  ): Promise<ImportResultDto<Income>> {
    if (!fileBuffer) throw new BadRequestException('File buffer is required');

    try {
      const wb = XLSX.read(fileBuffer, { type: 'buffer' });
      const sheetName = wb.SheetNames[0];

      if (!sheetName) {
        throw new BadRequestException('Excel file does not contain any worksheets');
      }

      const worksheet = wb.Sheets[sheetName];
      if (!worksheet) {
        throw new BadRequestException('Worksheet not found');
      }

      // Get the range of the worksheet to validate structure
      const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
      if (range.e.r < 1) {
        // At least header + 1 data row
        throw new BadRequestException('Excel file must contain at least one data row');
      }

      const rows = XLSX.utils.sheet_to_json<ExcelRow>(worksheet, {
        defval: '',
        raw: false, // This ensures dates are parsed correctly
      });

      // Validate Excel structure by checking first row (if exists)
      if (rows.length > 0) {
        this.validateExcelStructure(rows[0]);
      }

      const importResult: ImportResultDto<Income> = {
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
            !row.value ||
            !row.incomeConceptCode ||
            !row.paymentMethodCode ||
            !row.paymentTypeCode
          ) {
            importResult.errors.push({
              row: rowNumber,
              reason:
                'Missing required fields: date, value, incomeConceptCode, paymentMethodCode, or paymentTypeCode',
            });
            importResult.skipped++;
            continue;
          }

          // Parse and validate date
          let dateValue: Date;
          if (typeof row.date === 'string') {
            dateValue = new Date(row.date);
            if (isNaN(dateValue.getTime())) {
              importResult.errors.push({
                row: rowNumber,
                reason: 'Invalid date format. Expected format: YYYY-MM-DD or MM/DD/YYYY',
              });
              importResult.skipped++;
              continue;
            }
          } else if (row.date instanceof Date) {
            dateValue = row.date;
          } else {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Date must be a valid date string or Date object',
            });
            importResult.skipped++;
            continue;
          }

          // Validate date is not in the future
          const today = new Date();
          today.setHours(23, 59, 59, 999); // End of today
          if (dateValue > today) {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Transaction date cannot be in the future',
            });
            importResult.skipped++;
            continue;
          }

          // Parse and validate numeric values
          const value = Number(row.value);
          const incomeConceptCode = Number(row.incomeConceptCode);
          const paymentMethodCode = Number(row.paymentMethodCode);
          const paymentTypeCode = Number(row.paymentTypeCode);

          // Validate numeric fields
          if (isNaN(value) || value <= 0 || value > 99999999.99) {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Value must be a positive number and not exceed 99,999,999.99',
            });
            importResult.skipped++;
            continue;
          }

          if (isNaN(incomeConceptCode) || incomeConceptCode <= 0) {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Income concept code must be a valid positive number',
            });
            importResult.skipped++;
            continue;
          }

          if (isNaN(paymentMethodCode) || paymentMethodCode <= 0) {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Payment method code must be a valid positive number',
            });
            importResult.skipped++;
            continue;
          }

          if (isNaN(paymentTypeCode) || paymentTypeCode <= 0) {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Payment type code must be a valid positive number',
            });
            importResult.skipped++;
            continue;
          }

          // Validate person data if provided
          let personData:
            | { documentNumber: string; documentType: string; name: string }
            | undefined;
          if (row.personDocumentNumber || row.personDocumentType || row.personName) {
            if (!row.personDocumentNumber || !row.personDocumentType || !row.personName) {
              importResult.errors.push({
                row: rowNumber,
                reason:
                  'If person data is provided, all fields are required: personDocumentNumber, personDocumentType, and personName',
              });
              importResult.skipped++;
              continue;
            }

            personData = {
              documentNumber: String(row.personDocumentNumber).trim(),
              documentType: String(row.personDocumentType).trim(),
              name: String(row.personName).trim(),
            };

            // Validate person data constraints
            if (personData.documentNumber.length > 15) {
              importResult.errors.push({
                row: rowNumber,
                reason: 'Person document number cannot exceed 15 characters',
              });
              importResult.skipped++;
              continue;
            }

            if (personData.name.length > 30) {
              importResult.errors.push({
                row: rowNumber,
                reason: 'Person name cannot exceed 30 characters',
              });
              importResult.skipped++;
              continue;
            }
          }

          // Validate additional detail length
          const additionalDetail = row.additionalDetail
            ? String(row.additionalDetail).trim()
            : undefined;
          if (additionalDetail && additionalDetail.length > 500) {
            importResult.errors.push({
              row: rowNumber,
              reason: 'Additional detail cannot exceed 500 characters',
            });
            importResult.skipped++;
            continue;
          }

          // Create the income DTO
          const createDto: CreateIncomeDto = {
            value,
            additionalDetail,
            date: dateValue,
            person: personData,
            incomeConceptCode,
            paymentMethodCode,
            paymentTypeCode,
          };

          // Check for duplicates before creating
          try {
            await this.checkDuplicateIncome(createDto, performedById);
          } catch (validationError) {
            importResult.errors.push({
              row: rowNumber,
              reason:
                validationError instanceof Error
                  ? validationError.message
                  : 'Duplicate validation failed',
            });
            importResult.skipped++;
            continue;
          }

          // Create the income using the existing create method
          const savedIncome = await this.create(createDto, performedById);
          if (importResult.entities) {
            importResult.entities.push(savedIncome);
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
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to process Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Validates that the Excel file has the expected structure
   * @param firstRow First data row from Excel
   */
  private validateExcelStructure(firstRow: Record<string, any>): void {
    const requiredColumns = [
      'date',
      'value',
      'incomeConceptCode',
      'paymentMethodCode',
      'paymentTypeCode',
    ];

    const optionalColumns = [
      'additionalDetail',
      'personDocumentNumber',
      'personDocumentType',
      'personName',
    ];

    const allowedColumns = [...requiredColumns, ...optionalColumns];
    const actualColumns = Object.keys(firstRow);

    // Check for missing required columns
    const missingRequired = requiredColumns.filter((col) => !actualColumns.includes(col));
    if (missingRequired.length > 0) {
      throw new BadRequestException(
        `Excel file is missing required columns: ${missingRequired.join(', ')}. ` +
          `Required columns are: ${requiredColumns.join(', ')}`
      );
    }

    // Check for unexpected columns
    const unexpectedColumns = actualColumns.filter((col) => !allowedColumns.includes(col));
    if (unexpectedColumns.length > 0) {
      throw new BadRequestException(
        `Excel file contains unexpected columns: ${unexpectedColumns.join(', ')}. ` +
          `Allowed columns are: ${allowedColumns.join(', ')}`
      );
    }
  }

  /**
   * Summarizes incomes for a specific date and returns individual transactions
   * @param date Date object
   * @returns Income summary with breakdown by concept and individual transactions
   */
  async summarizeIncomesForDate(date: Date): Promise<{
    totalIncome: number;
    breakdownByConcept: Record<number, number>;
    transactions: Income[];
  }> {
    // Set date to start of day to ensure we get all incomes for that date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const incomes = await this.incomeRepository.find({
      where: {
        date: Between(startOfDay, endOfDay),
      },
      relations: {
        person: true,
        incomeConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
      select: {
        id: true,
        value: true,
        additionalDetail: true,
        date: true,
        person: {
          documentNumber: true,
          documentType: true,
          name: true,
        },
        incomeConcept: {
          code: true,
          description: true,
        },
        paymentMethod: {
          code: true,
          description: true,
        },
        paymentType: {
          code: true,
          description: true,
        },
        user: {
          id: true,
          name: true,
          lastName: true,
        },
      },
      order: { date: 'DESC', id: 'DESC' },
    });

    const totalIncome = incomes.reduce((sum, income) => sum + income.value, 0);
    const breakdownByConcept = incomes.reduce(
      (acc, income) => {
        acc[income.incomeConcept.code] = (acc[income.incomeConcept.code] || 0) + income.value;
        return acc;
      },
      {} as Record<number, number>
    );

    return {
      totalIncome,
      breakdownByConcept,
      transactions: incomes,
    };
  }

  /**
   * Lists incomes by user within date range
   * @param userId User ID
   * @param range Date range with Date objects
   * @returns Array of incomes
   */
  async listByUser(userId: number, range: DateRangeDto): Promise<Income[]> {
    const whereConditions: FindOptionsWhere<Income> = {
      user: { id: userId },
      date: Between(range.from, range.to),
    };
    return this.incomeRepository.find({
      where: whereConditions,
      relations: {
        person: true,
        incomeConcept: true,
        paymentMethod: true,
        paymentType: true,
        user: true,
      },
      select: {
        id: true,
        value: true,
        additionalDetail: true,
        date: true,
        person: {
          documentNumber: true,
          documentType: true,
          name: true,
        },
        incomeConcept: {
          code: true,
          description: true,
        },
        paymentMethod: {
          code: true,
          description: true,
        },
        paymentType: {
          code: true,
          description: true,
        },
        user: {
          id: true,
          name: true,
          lastName: true,
        },
      },
      order: { date: 'DESC', id: 'DESC' },
    });
  }

  /**
   * Checks for duplicate incomes to prevent double entries
   * @param dto Income data
   * @param userId User ID
   */
  private async checkDuplicateIncome(dto: CreateIncomeDto, userId: number): Promise<void> {
    const startOfDay = new Date(dto.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(dto.date);
    endOfDay.setHours(23, 59, 59, 999);

    const where: FindOptionsWhere<Income> = {
      value: dto.value,
      date: Between(startOfDay, endOfDay),
      user: { id: userId },
      incomeConcept: { code: dto.incomeConceptCode },
      ...(dto.person?.documentNumber
        ? { person: { documentNumber: dto.person.documentNumber } } // mismo día, monto, concepto y MISMA persona
        : { person: IsNull() }), // o bien, que no tenga persona
    };

    const existing = await this.incomeRepository.findOne({ where });
    if (existing) {
      throw new BadRequestException(
        'A similar income with the same amount, date (day), user, concept, and person already exists'
      );
    }
  }
}
