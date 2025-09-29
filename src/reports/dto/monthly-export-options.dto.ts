import { IsNumber, IsOptional, IsPositive, Max, Min } from 'class-validator';
import { ExcelExportOptionsDto } from '../../excel/dto/excel-export-options.dto';

export class MonthlyExportQueryDto extends ExcelExportOptionsDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  year?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(1)
  @Max(12)
  month?: number;
}
