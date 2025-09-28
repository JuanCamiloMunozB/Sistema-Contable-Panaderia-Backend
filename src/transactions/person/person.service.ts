import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { Person } from './entities/person.entity';

@Injectable()
export class PersonService {
  constructor(
    @InjectRepository(Person)
    private personRepository: Repository<Person>
  ) {}

  /**
   * Finds a person by document type and number
   * @param documentType Document type
   * @param documentNumber Document number
   * @returns Person if found, null otherwise
   */
  async findByDocument(documentNumber: string): Promise<Person> {
    const person = await this.personRepository.findOne({
      where: { documentNumber },
    });

    if (!person) {
      throw new NotFoundException('Person not found');
    }
    return person;
  }

  /**
   * Finds or creates a person
   * @param dto Person creation data
   * @returns Found or created person
   */
  async findOrCreate(dto: CreatePersonDto): Promise<Person> {
    const person = await this.personRepository.findOne({
      where: { documentNumber: dto.documentNumber },
    });

    if (person) {
      return person;
    }

    const newPerson = this.personRepository.create(dto);
    return this.personRepository.save(newPerson);
  }

  /**
   * Updates person information if needed
   * @param documentNumber Document number
   * @param dto Person update data
   * @returns Updated person
   */
  async updatePersonIfNeeded(documentNumber: string, dto: UpdatePersonDto): Promise<Person> {
    const person = await this.personRepository.findOne({
      where: { documentNumber },
    });

    if (!person) {
      throw new NotFoundException('Person not found');
    }

    // Update person properties if needed
    const updatedPerson = Object.assign(person, dto);
    return this.personRepository.save(updatedPerson);
  }
}
