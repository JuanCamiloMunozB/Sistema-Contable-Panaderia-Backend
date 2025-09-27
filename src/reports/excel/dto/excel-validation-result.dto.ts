import { IsArray, IsBoolean } from 'class-validator';

export class ExcelValidationErrorDto {
  row: number;
  message: string;
}

export class ExcelValidationResultDto {
  @IsBoolean()
  valid: boolean;

  @IsArray()
  errors: ExcelValidationErrorDto[];
}
