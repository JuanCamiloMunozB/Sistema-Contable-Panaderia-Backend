import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Validate } from 'class-validator';
import { IsDateStringValidator } from '../../common/validators/is-date-string.validator';
import { ExcelExportOptionsDto } from '../../excel/dto/excel-export-options.dto';

export class DailyExportQueryDto extends ExcelExportOptionsDto {
  @ApiProperty({
    description: 'Fecha para la cual se desea el reporte en formato AAAA-MM-DD',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Validate(IsDateStringValidator)
  date?: string;
}
