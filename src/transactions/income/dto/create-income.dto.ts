import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
import { CreatePersonDto } from '../../person/dto/create-person.dto';

export class CreateIncomeDto {
  @ApiProperty({ example: 125000.5, maximum: 99999999.99 })
  @IsNumber()
  @IsPositive()
  @Max(99999999.99)
  value: number;

  @ApiPropertyOptional({ maxLength: 500, example: 'Venta servicio' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  additionalDetail?: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2024-09-15T00:00:00Z' })
  @IsDate()
  @Type(() => Date)
  @Validate(DateNotFutureValidator)
  date: Date;

  @ApiPropertyOptional({ type: () => CreatePersonDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePersonDto)
  person?: CreatePersonDto;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsPositive()
  paymentMethodCode: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @IsPositive()
  paymentTypeCode: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @IsPositive()
  incomeConceptCode: number;
}
