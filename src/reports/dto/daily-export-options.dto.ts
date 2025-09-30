import { IsOptional, IsString, Validate } from 'class-validator';
import { IsDateStringValidator } from '../../common/validators/is-date-string.validator';
import { ExcelExportOptionsDto } from '../../excel/dto/excel-export-options.dto';

export class DailyExportQueryDto extends ExcelExportOptionsDto {
  @IsOptional()
  @IsString()
  @Validate(IsDateStringValidator)
  date?: string;
}
