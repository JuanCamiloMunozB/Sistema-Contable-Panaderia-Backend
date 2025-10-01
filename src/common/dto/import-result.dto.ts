export class ImportErrorDto {
  row: number;
  reason: string;
}

export class ImportResultDto<T> {
  created: number;
  skipped: number;
  errors: ImportErrorDto[];
  entities?: T[];
}
