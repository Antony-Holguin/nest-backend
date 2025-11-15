import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({
    example: 'Exportar Reportes',
    description: 'Nombre descriptivo del permiso',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 'export:reports',
    description: 'Slug único del permiso (formato: accion:recurso)',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiProperty({
    example: 'Permite exportar reportes del sistema a diversos formatos',
    description: 'Descripción detallada del permiso (opcional)',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: 'reports',
    description: 'Categoría del permiso para organización (opcional, por defecto: general)',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  category?: string;
}
