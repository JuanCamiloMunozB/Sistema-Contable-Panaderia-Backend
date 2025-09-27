import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentMethod } from './entities/payment-method.entity';
import { PaymentType } from './entities/payment-type.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentMethod)
    private paymentMethodRepository: Repository<PaymentMethod>,
    @InjectRepository(PaymentType)
    private paymentTypeRepository: Repository<PaymentType>
  ) {}
  /**
   * Gets all payment methods
   * @returns Array of payment methods
   */
  async findAllMethods(): Promise<PaymentMethod[]> {
    return await this.paymentMethodRepository.find();
  }

  /**
   * Gets a payment method by code
   * @param code Payment method code
   * @returns Payment method
   */
  async findMethodByCode(code: number): Promise<PaymentMethod> {
    const method = await this.paymentMethodRepository.findOne({ where: { code } });
    if (!method) {
      throw new NotFoundException('Payment method not found');
    }
    return method;
  }

  /**
   * Gets all payment types
   * @returns Array of payment types
   */
  async findAllTypes(): Promise<PaymentType[]> {
    return await this.paymentTypeRepository.find();
  }

  /**
   * Gets a payment type by code
   * @param code Payment type code
   * @returns Payment type
   */
  async findTypeByCode(code: number): Promise<PaymentType> {
    const type = await this.paymentTypeRepository.findOne({ where: { code } });
    if (!type) {
      throw new NotFoundException('Payment type not found');
    }
    return type;
  }
}
