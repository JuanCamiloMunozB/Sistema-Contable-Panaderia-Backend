import { ApiProperty } from '@nestjs/swagger';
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
  @ApiProperty({ description: 'Valor del gasto' })
  @IsNumber()
  @IsPositive()
  @Max(99999999.99)
  value: number;

  @ApiProperty({ description: 'Detalle adicional del gasto', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  additionalDetail?: string;

  @ApiProperty({ description: 'Fecha del gasto' })
  @IsDate()
  @Type(() => Date)
  @Validate(DateNotFutureValidator)
  date: Date;

  @ApiProperty({ description: 'Persona asociada al gasto', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePersonDto)
  person?: CreatePersonDto;

  @ApiProperty({ description: 'Código del método de pago' })
  @IsNumber()
  @IsPositive()
  paymentMethodCode: number;

  @ApiProperty({ description: 'Código del tipo de pago' })
  @IsNumber()
  @IsPositive()
  paymentTypeCode: number;

  @ApiProperty({ description: 'Código del concepto de gasto' })
  @IsNumber()
  @IsPositive()
  expenseConceptCode: number;
}
