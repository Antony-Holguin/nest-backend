import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Permissions')
@Controller('permissions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear un nuevo permiso', description: 'Crea un permiso personalizado en el sistema. Solo accesible por administradores.' })
  @ApiResponse({ status: 201, description: 'Permiso creado exitosamente' })
  @ApiResponse({ status: 403, description: 'Sin permiso - Requiere rol admin' })
  @ApiResponse({ status: 409, description: 'Ya existe un permiso con ese nombre o slug' })
  async create(@Body() createPermissionDto: CreatePermissionDto) {
    return await this.permissionsService.create(
      createPermissionDto.name,
      createPermissionDto.slug,
      createPermissionDto.description,
      createPermissionDto.category,
    );
  }

  @Get()
  @Roles('admin', 'moderator')
  @ApiOperation({
    summary: 'Listar todos los permisos',
    description: 'Obtiene todos los permisos del sistema. Opcionalmente puede filtrar por categoría.'
  })
  @ApiQuery({ name: 'category', required: false, description: 'Filtrar por categoría (ej: posts, users, roles, permissions)' })
  @ApiResponse({ status: 200, description: 'Lista de permisos obtenida' })
  @ApiResponse({ status: 403, description: 'Sin permiso - Requiere rol admin o moderator' })
  async findAll(@Query('category') category?: string) {
    if (category) {
      return await this.permissionsService.findByCategory(category);
    }
    return await this.permissionsService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'moderator')
  @ApiOperation({ summary: 'Obtener un permiso por ID', description: 'Obtiene la información de un permiso específico.' })
  @ApiParam({ name: 'id', description: 'ID del permiso', type: Number })
  @ApiResponse({ status: 200, description: 'Permiso encontrado' })
  @ApiResponse({ status: 403, description: 'Sin permiso' })
  @ApiResponse({ status: 404, description: 'Permiso no encontrado' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.permissionsService.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar un permiso', description: 'Actualiza la información de un permiso existente.' })
  @ApiParam({ name: 'id', description: 'ID del permiso a actualizar', type: Number })
  @ApiResponse({ status: 200, description: 'Permiso actualizado' })
  @ApiResponse({ status: 403, description: 'Sin permiso' })
  @ApiResponse({ status: 404, description: 'Permiso no encontrado' })
  @ApiResponse({ status: 409, description: 'Conflicto con nombre o slug existente' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ) {
    return await this.permissionsService.update(
      id,
      updatePermissionDto.name,
      updatePermissionDto.slug,
      updatePermissionDto.description,
      updatePermissionDto.category,
    );
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un permiso', description: 'Elimina un permiso del sistema permanentemente.' })
  @ApiParam({ name: 'id', description: 'ID del permiso a eliminar', type: Number })
  @ApiResponse({ status: 204, description: 'Permiso eliminado exitosamente' })
  @ApiResponse({ status: 403, description: 'Sin permiso' })
  @ApiResponse({ status: 404, description: 'Permiso no encontrado' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.permissionsService.remove(id);
  }
}
