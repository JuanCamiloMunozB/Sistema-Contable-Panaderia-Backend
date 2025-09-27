import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ExcelExportOptionsDto {
  @IsOptional()
  @IsBoolean()
  includeDetails?: boolean;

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
