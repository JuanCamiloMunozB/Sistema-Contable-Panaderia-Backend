import { Type } from 'class-transformer';
import {
  IsDate,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Validate,
  ValidateNested,
} from 'class-validator';
import { DateNotFutureValidator } from '../../../common/validators/date-not-future.validator';
import { CreatePersonDto } from '../../../transactions/person/dto/create-person.dto';

export class CreateExpenseDto {
  @IsNumber()
  @IsPositive()
  @Max(99999999.99)
  value: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  additionalDetail?: string;

  @IsDate()
  @Type(() => Date)
  @Validate(DateNotFutureValidator)
  date: Date;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePersonDto)
  person?: CreatePersonDto;

  @IsNumber()
  @IsPositive()
  paymentMethodCode: number;

  @IsNumber()
  @IsPositive()
  paymentTypeCode: number;

  @IsNumber()
  @IsPositive()
  expenseConceptCode: number;
}
