import { Injectable } from '@nestjs/common';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { Person } from './entities/person.entity';

@Injectable()
export class PersonService {
  /**
   * Finds a person by document type and number
   * @param documentType Document type
   * @param documentNumber Document number
   * @returns Person if found, null otherwise
   */
  async findByDocument(documentType: string, documentNumber: string): Promise<Person | null> {
    throw new Error('Not implemented');
  }

  /**
   * Finds a person by document number (ID)
   * @param documentNumber Document number
   * @returns Person if found, null otherwise
   */
  async findById(documentNumber: string): Promise<Person | null> {
    throw new Error('Not implemented');
  }

  /**
   * Finds or creates a person
   * @param dto Person creation data
   * @returns Found or created person
   */
  async findOrCreate(dto: CreatePersonDto): Promise<Person> {
    throw new Error('Not implemented');
  }

  /**
   * Updates person information if needed
   * @param documentNumber Document number
   * @param dto Person update data
   * @returns Updated person
   */
  async updatePersonIfNeeded(documentNumber: string, dto: UpdatePersonDto): Promise<Person> {
    throw new Error('Not implemented');
  }
}
