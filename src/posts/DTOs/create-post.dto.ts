import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreatePostDto {
    @IsString()
    @MaxLength(255)
    title!: string;

    @IsString()
    @MaxLength(255)
    description!: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    author?: string;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}