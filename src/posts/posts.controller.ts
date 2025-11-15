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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './DTOs/create-post.dto';
import { UpdatePostDto } from './DTOs/update-post.dto';
import { PostResponseDto } from './DTOs/post-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Posts')
@Controller('posts')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Post()
    @Permissions('create:posts')
    @ApiBearerAuth('JWT-auth')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Crear un nuevo post',
        description: 'Crea una nueva publicación. Requiere el permiso "create:posts".',
    })
    @ApiResponse({ status: 201, description: 'Post creado exitosamente', type: PostResponseDto })
    @ApiResponse({ status: 401, description: 'No autenticado' })
    @ApiResponse({ status: 403, description: 'Sin permiso: create:posts' })
    async create(@Body() createPostDto: CreatePostDto, @Request() req: any): Promise<PostResponseDto> {
        // El usuario autenticado está disponible en req.user
        console.log('Usuario creando post:', req.user.email);
        return await this.postsService.create(createPostDto);
    }

    @Public()
    @Get()
    @ApiOperation({
        summary: 'Listar todos los posts',
        description: 'Obtiene todos los posts del sistema. Endpoint público.',
    })
    @ApiResponse({ status: 200, description: 'Lista de posts', type: [PostResponseDto] })
    async findAll(): Promise<PostResponseDto[]> {
        return await this.postsService.findAll();
    }

    @Public()
    @Get('/active')
    @ApiOperation({
        summary: 'Listar posts activos',
        description: 'Obtiene solo los posts que están activos. Endpoint público.',
    })
    @ApiResponse({ status: 200, description: 'Lista de posts activos', type: [PostResponseDto] })
    async findActive(): Promise<PostResponseDto[]> {
        return await this.postsService.findActive();
    }

    @Public()
    @Get('/:id')
    @ApiOperation({
        summary: 'Obtener un post por ID',
        description: 'Obtiene la información detallada de un post específico. Endpoint público.',
    })
    @ApiParam({ name: 'id', description: 'ID del post', type: Number })
    @ApiResponse({ status: 200, description: 'Post encontrado', type: PostResponseDto })
    @ApiResponse({ status: 404, description: 'Post no encontrado' })
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.findOne(id);
    }

    @Put('/:id')
    @Permissions('edit:posts')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Actualizar un post',
        description: 'Actualiza la información de un post existente. Requiere el permiso "edit:posts".',
    })
    @ApiParam({ name: 'id', description: 'ID del post a actualizar', type: Number })
    @ApiResponse({ status: 200, description: 'Post actualizado', type: PostResponseDto })
    @ApiResponse({ status: 401, description: 'No autenticado' })
    @ApiResponse({ status: 403, description: 'Sin permiso: edit:posts' })
    @ApiResponse({ status: 404, description: 'Post no encontrado' })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updatePostDto: UpdatePostDto
    ): Promise<PostResponseDto> {
        return await this.postsService.update(id, updatePostDto);
    }

    @Patch('/:id/toggle')
    @Permissions('publish:posts')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Cambiar estado de activación',
        description: 'Alterna el estado activo/inactivo de un post. Requiere el permiso "publish:posts".',
    })
    @ApiParam({ name: 'id', description: 'ID del post', type: Number })
    @ApiResponse({ status: 200, description: 'Estado actualizado', type: PostResponseDto })
    @ApiResponse({ status: 401, description: 'No autenticado' })
    @ApiResponse({ status: 403, description: 'Sin permiso: publish:posts' })
    @ApiResponse({ status: 404, description: 'Post no encontrado' })
    async toggleStatus(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.toggleStatus(id);
    }

    @Delete('/:id')
    @Permissions('delete:posts')
    @ApiBearerAuth('JWT-auth')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: 'Eliminar un post',
        description: 'Elimina permanentemente un post del sistema. Requiere el permiso "delete:posts".',
    })
    @ApiParam({ name: 'id', description: 'ID del post a eliminar', type: Number })
    @ApiResponse({ status: 204, description: 'Post eliminado exitosamente' })
    @ApiResponse({ status: 401, description: 'No autenticado' })
    @ApiResponse({ status: 403, description: 'Sin permiso: delete:posts' })
    @ApiResponse({ status: 404, description: 'Post no encontrado' })
    async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return await this.postsService.remove(id);
    }
}
