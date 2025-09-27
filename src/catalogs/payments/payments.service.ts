import { Injectable } from '@nestjs/common';
import { PaymentMethod } from './entities/payment-method.entity';
import { PaymentType } from './entities/payment-type.entity';

@Injectable()
export class PaymentsService {
  /**
   * Gets all payment methods
   * @returns Array of payment methods
   */
  async findAllMethods(): Promise<PaymentMethod[]> {
    throw new Error('Not implemented');
  }

  /**
   * Gets a payment method by code
   * @param code Payment method code
   * @returns Payment method
   */
  async findMethodByCode(code: number): Promise<PaymentMethod> {
    throw new Error('Not implemented');
  }

  /**
   * Gets all payment types
   * @returns Array of payment types
   */
  async findAllTypes(): Promise<PaymentType[]> {
    throw new Error('Not implemented');
  }

  /**
   * Gets a payment type by code
   * @param code Payment type code
   * @returns Payment type
   */
  async findTypeByCode(code: number): Promise<PaymentType> {
    throw new Error('Not implemented');
  }
}
