import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ name: 'dateNotFuture', async: false })
export class DateNotFutureValidator implements ValidatorConstraintInterface {
  validate(date: Date) {
    if (!date || !(date instanceof Date)) return false;

    const today = new Date();
    // Reset time to compare only dates
    today.setHours(23, 59, 59, 999);

    return date <= today;
  }

  defaultMessage() {
    return 'Transaction date cannot be in the future';
  }
}
