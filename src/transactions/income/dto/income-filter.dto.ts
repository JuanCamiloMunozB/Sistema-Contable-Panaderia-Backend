import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class IncomeFilterDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Buscar por detalle adicional o número de documento de la persona',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Fecha de inicio del rango de búsqueda', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateFrom?: Date;

  @ApiPropertyOptional({ description: 'Fecha de fin del rango de búsqueda', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateTo?: Date;

  @ApiPropertyOptional({ description: 'ID del usuario que creó el ingreso', required: false })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiPropertyOptional({ description: 'Código del concepto de ingreso', required: false })
  @IsOptional()
  @IsNumber()
  incomeConceptCode?: number;

  @ApiPropertyOptional({ description: 'Código del método de pago', required: false })
  @IsOptional()
  @IsNumber()
  paymentMethodCode?: number;

  @ApiPropertyOptional({ description: 'Código del tipo de pago', required: false })
  @IsOptional()
  @IsNumber()
  paymentTypeCode?: number;

  @ApiPropertyOptional({
    description: 'Número de documento de la persona asociada',
    required: false,
  })
  @IsOptional()
  @IsString()
  personDocumentNumber?: string;
}
