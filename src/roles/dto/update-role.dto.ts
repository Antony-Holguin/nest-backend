import { IsString, IsOptional, IsArray, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRoleDto {
  @ApiProperty({
    example: 'Nuevo Nombre del Rol',
    description: 'Nuevo nombre del rol',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    example: 'nuevo-slug',
    description: 'Nuevo slug del rol',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({
    example: 'Nueva descripción del rol',
    description: 'Nueva descripción',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: [1, 2, 3],
    description: 'Nuevos IDs de permisos (reemplaza los existentes)',
    required: false,
    type: [Number],
    isArray: true,
  })
  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  permissionIds?: number[];
}
