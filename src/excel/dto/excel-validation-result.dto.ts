import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean } from 'class-validator';

export class ExcelValidationErrorDto {
  @ApiProperty({ description: 'Número de fila con error' })
  row: number;

  @ApiProperty({ description: 'Mensaje de error' })
  message: string;
}

export class ExcelValidationResultDto {
  @ApiProperty({ description: 'Indica si el archivo es válido' })
  @IsBoolean()
  valid: boolean;

  @ApiProperty({ description: 'Lista de errores encontrados durante la validación' })
  @IsArray()
  errors: ExcelValidationErrorDto[];
}
