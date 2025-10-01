import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class MonthlyExportQueryDto {
  @ApiPropertyOptional({ description: 'Año del reporte (AAAA)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  year?: number;

  @ApiPropertyOptional({ description: 'Mes (1-12)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @ApiPropertyOptional({ description: 'Incluir detalles' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  includeDetails?: boolean;

  @ApiPropertyOptional({ description: 'Incluir encabezados' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  includeHeaders?: boolean;

  @ApiPropertyOptional({ description: 'Nombre de la hoja' })
  @IsOptional()
  @IsString()
  sheetName?: string;

  @ApiPropertyOptional({ description: 'Versión del formato' })
  @IsOptional()
  @IsString()
  formatVersion?: string;
}
