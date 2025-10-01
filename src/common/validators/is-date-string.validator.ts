import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { isValidDateString } from '../utils/date.utils';

@ValidatorConstraint({ name: 'isDateString', async: false })
export class IsDateStringValidator implements ValidatorConstraintInterface {
  validate(dateStr: string) {
    return typeof dateStr === 'string' && isValidDateString(dateStr);
  }
  defaultMessage() {
    return 'Invalid date format';
  }
}
