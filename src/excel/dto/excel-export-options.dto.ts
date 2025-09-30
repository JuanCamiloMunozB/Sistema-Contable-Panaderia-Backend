import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ExcelExportOptionsDto {
  @IsOptional()
  @IsBoolean()
  includeDetails?: boolean; // Whether to include detailed transactions

  @IsOptional()
  @IsString()
  formatVersion?: string;

  @IsOptional()
  @IsString()
  sheetName?: string;

  @IsOptional()
  @IsBoolean()
  includeHeaders?: boolean;
}
