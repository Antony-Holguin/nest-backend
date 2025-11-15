import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty({
        example: 'Mi primer post en NestJS',
        description: 'Título del post',
        maxLength: 255,
        type: String,
    })
    @IsString()
    @MaxLength(255)
    title!: string;

    @ApiProperty({
        example: 'Este es un post de ejemplo sobre cómo crear una API con NestJS',
        description: 'Descripción o contenido del post',
        maxLength: 255,
        type: String,
    })
    @IsString()
    @MaxLength(255)
    description!: string;

    @ApiProperty({
        example: 'Juan Pérez',
        description: 'Autor del post (opcional)',
        required: false,
        maxLength: 100,
        type: String,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    author?: string;

    @ApiProperty({
        example: true,
        description: 'Estado de activación del post (por defecto: true)',
        required: false,
        default: true,
        type: Boolean,
    })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}