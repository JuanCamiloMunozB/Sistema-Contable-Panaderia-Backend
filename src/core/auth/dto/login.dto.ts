import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsNotEmpty()
  @IsString()
  username: string; // email en Supabase

  @IsNotEmpty()
  @IsString()
  password: string;
}
