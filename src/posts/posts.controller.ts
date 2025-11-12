import {
    Body,
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    ParseIntPipe,
    HttpCode,
    HttpStatus,
    Patch,
    UseGuards,
    Request
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './DTOs/create-post.dto';
import { UpdatePostDto } from './DTOs/update-post.dto';
import { PostResponseDto } from './DTOs/post-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('posts')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Post()
    @Permissions('create:posts')
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createPostDto: CreatePostDto, @Request() req: any): Promise<PostResponseDto> {
        // El usuario autenticado está disponible en req.user
        console.log('Usuario creando post:', req.user.email);
        return await this.postsService.create(createPostDto);
    }

    @Public()
    @Get()
    async findAll(): Promise<PostResponseDto[]> {
        return await this.postsService.findAll();
    }

    @Public()
    @Get('/active')
    async findActive(): Promise<PostResponseDto[]> {
        return await this.postsService.findActive();
    }

    @Public()
    @Get('/:id')
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.findOne(id);
    }

    @Put('/:id')
    @Permissions('edit:posts')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updatePostDto: UpdatePostDto
    ): Promise<PostResponseDto> {
        return await this.postsService.update(id, updatePostDto);
    }

    @Patch('/:id/toggle')
    @Permissions('publish:posts')
    async toggleStatus(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.toggleStatus(id);
    }

    @Delete('/:id')
    @Permissions('delete:posts')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return await this.postsService.remove(id);
    }
}
