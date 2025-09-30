import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'Nombre de usuario (email en Supabase)' })
  @IsNotEmpty()
  @IsString()
  username: string; // email en Supabase

  @ApiProperty({ description: 'Contraseña' })
  @IsNotEmpty()
  @IsString()
  password: string;
}
