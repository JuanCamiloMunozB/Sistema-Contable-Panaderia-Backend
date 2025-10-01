// src/excel/dto/excel-export-options.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ExcelExportOptionsDto {
  @ApiPropertyOptional({ description: 'Nombre del archivo de exportación' })
  @IsOptional()
  @IsString()
  fileName?: string;

  @ApiPropertyOptional({ description: 'Incluir detalles en la exportación' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  includeDetails?: boolean;

  @ApiPropertyOptional({ description: 'Versión del formato de exportación' })
  @IsOptional()
  @IsString()
  formatVersion?: string;

  @ApiPropertyOptional({ description: 'Nombre de la hoja en el archivo Excel' })
  @IsOptional()
  @IsString()
  sheetName?: string;

  @ApiPropertyOptional({ description: 'Incluir encabezados en la exportación' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  includeHeaders?: boolean;
}
