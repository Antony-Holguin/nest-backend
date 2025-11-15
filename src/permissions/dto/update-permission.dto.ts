import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePermissionDto {
  @ApiProperty({
    example: 'Nuevo Nombre del Permiso',
    description: 'Nuevo nombre del permiso',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    example: 'nuevo:slug',
    description: 'Nuevo slug del permiso',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({
    example: 'Nueva descripción del permiso',
    description: 'Nueva descripción',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: 'nueva-categoria',
    description: 'Nueva categoría',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  category?: string;
}
