import { IsString, IsNotEmpty, IsOptional, IsArray, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({
    example: 'Content Manager',
    description: 'Nombre del rol',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 'content-manager',
    description: 'Slug único del rol (formato kebab-case)',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiProperty({
    example: 'Gestiona todo el contenido de la plataforma',
    description: 'Descripción del rol (opcional)',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: [1, 2, 3, 4, 5],
    description: 'IDs de los permisos a asignar al rol',
    required: false,
    type: [Number],
    isArray: true,
  })
  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  permissionIds?: number[];
}
