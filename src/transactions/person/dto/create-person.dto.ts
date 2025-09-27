import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreatePersonDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(15)
  documentNumber: string;

  @IsNotEmpty()
  @IsString()
  documentType: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  name: string;
}
