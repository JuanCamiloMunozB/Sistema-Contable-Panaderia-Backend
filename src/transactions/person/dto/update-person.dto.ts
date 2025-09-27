import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { CreatePersonDto } from './create-person.dto';

export class UpdatePersonDto extends PartialType(CreatePersonDto) {
  @IsOptional()
  @IsString()
  documentType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  name?: string;
}
