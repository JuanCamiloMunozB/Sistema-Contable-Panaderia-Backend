import { ValidatorConstraintInterface } from 'class-validator';
import { isValidDateString } from '../utils/date.utils';

export class IsDateStringValidator implements ValidatorConstraintInterface {
  validate(dateStr: string) {
    return typeof dateStr === 'string' && isValidDateString(dateStr);
  }

  defaultMessage() {
    return 'Invalid date format. Please use YYYY-MM-DD.';
  }
}
