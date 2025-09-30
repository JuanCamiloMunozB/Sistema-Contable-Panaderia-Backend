import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { ApiProperty } from '@nestjs/swagger';

export class ExpenseFilterDto extends PaginationDto {
  @ApiProperty({ description: 'Buscar por detalle o detalle adicional', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Fecha de inicio del rango de búsqueda', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateFrom?: Date;

  @ApiProperty({ description: 'Fecha de fin del rango de búsqueda', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateTo?: Date;

  @ApiProperty({ description: 'ID del usuario que creó el gasto', required: false })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiProperty({ description: 'Código del concepto de gasto', required: false })
  @IsOptional()
  @IsNumber()
  expenseConceptCode?: number;

  @ApiProperty({ description: 'Código del método de pago', required: false })
  @IsOptional()
  @IsNumber()
  paymentMethodCode?: number;

  @ApiProperty({ description: 'Código del tipo de pago', required: false })
  @IsOptional()
  @IsNumber()
  paymentTypeCode?: number;

  @ApiProperty({ description: 'Nombre de la persona asociada al gasto', required: false })
  @IsOptional()
  @IsString()
  personDocumentNumber?: string;
}
