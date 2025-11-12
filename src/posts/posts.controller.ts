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
    Patch
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './DTOs/create-post.dto';
import { UpdatePostDto } from './DTOs/update-post.dto';
import { PostResponseDto } from './DTOs/post-response.dto';

@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createPostDto: CreatePostDto): Promise<PostResponseDto> {
        return await this.postsService.create(createPostDto);
    }

    @Get()
    async findAll(): Promise<PostResponseDto[]> {
        return await this.postsService.findAll();
    }

    @Get('/active')
    async findActive(): Promise<PostResponseDto[]> {
        return await this.postsService.findActive();
    }

    @Get('/:id')
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.findOne(id);
    }

    @Put('/:id')
    async update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() updatePostDto: UpdatePostDto
    ): Promise<PostResponseDto> {
        return await this.postsService.update(id, updatePostDto);
    }

    @Patch('/:id/toggle')
    async toggleStatus(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.toggleStatus(id);
    }

    @Delete('/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return await this.postsService.remove(id);
    }
}
