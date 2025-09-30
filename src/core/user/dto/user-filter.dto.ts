import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UserFilterDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Buscar por nombre o apellido' })
  search?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Nombre del usuario' })
  name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Apellido del usuario' })
  lastName?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ description: 'Rol del usuario' })
  roleId?: number;
}
