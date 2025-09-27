import { IsString } from 'class-validator';

export class DateRangeDto {
  @IsString()
  from: string;

  @IsString()
  to: string;
}
