import { PartialType } from '@nestjs/mapped-types';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Nombre del usuario' })
  name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Apellido del usuario' })
  lastName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Nombre de usuario (email en Supabase)' })
  username?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ description: 'Rol del usuario' })
  roleId?: number;
}
