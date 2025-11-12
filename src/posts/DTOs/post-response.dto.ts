export class PostResponseDto {
    id!: number;
    title!: string;
    description!: string;
    author?: string;
    isActive!: boolean;
    createdAt!: Date;
}