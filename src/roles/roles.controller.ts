import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Roles')
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear un nuevo rol', description: 'Crea un rol personalizado con permisos asignados. Solo accesible por administradores.' })
  @ApiResponse({ status: 201, description: 'Rol creado exitosamente' })
  @ApiResponse({ status: 403, description: 'Sin permiso - Requiere rol admin' })
  @ApiResponse({ status: 409, description: 'Ya existe un rol con ese nombre o slug' })
  async create(@Body() createRoleDto: CreateRoleDto) {
    return await this.rolesService.create(
      createRoleDto.name,
      createRoleDto.slug,
      createRoleDto.description,
      createRoleDto.permissionIds,
    );
  }

  @Get()
  @Roles('admin', 'moderator')
  @ApiOperation({ summary: 'Listar todos los roles', description: 'Obtiene todos los roles del sistema con sus permisos. Requiere rol admin o moderador.' })
  @ApiResponse({ status: 200, description: 'Lista de roles obtenida' })
  @ApiResponse({ status: 403, description: 'Sin permiso - Requiere rol admin o moderator' })
  async findAll() {
    return await this.rolesService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'moderator')
  @ApiOperation({ summary: 'Obtener un rol por ID', description: 'Obtiene un rol específico con todos sus permisos.' })
  @ApiParam({ name: 'id', description: 'ID del rol', type: Number })
  @ApiResponse({ status: 200, description: 'Rol encontrado' })
  @ApiResponse({ status: 403, description: 'Sin permiso' })
  @ApiResponse({ status: 404, description: 'Rol no encontrado' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.rolesService.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar un rol', description: 'Actualiza la información de un rol. No se pueden modificar roles del sistema.' })
  @ApiParam({ name: 'id', description: 'ID del rol a actualizar', type: Number })
  @ApiResponse({ status: 200, description: 'Rol actualizado' })
  @ApiResponse({ status: 403, description: 'Sin permiso o rol del sistema' })
  @ApiResponse({ status: 404, description: 'Rol no encontrado' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return await this.rolesService.update(
      id,
      updateRoleDto.name,
      updateRoleDto.slug,
      updateRoleDto.description,
      updateRoleDto.permissionIds,
    );
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un rol', description: 'Elimina un rol del sistema. No se pueden eliminar roles del sistema.' })
  @ApiParam({ name: 'id', description: 'ID del rol a eliminar', type: Number })
  @ApiResponse({ status: 204, description: 'Rol eliminado exitosamente' })
  @ApiResponse({ status: 403, description: 'Sin permiso o rol del sistema' })
  @ApiResponse({ status: 404, description: 'Rol no encontrado' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.rolesService.remove(id);
  }

  @Post(':id/permissions')
  @Roles('admin')
  @ApiOperation({ summary: 'Asignar permisos a un rol', description: 'Asigna un conjunto de permisos a un rol existente.' })
  @ApiParam({ name: 'id', description: 'ID del rol', type: Number })
  @ApiResponse({ status: 200, description: 'Permisos asignados exitosamente' })
  @ApiResponse({ status: 403, description: 'Sin permiso' })
  @ApiResponse({ status: 404, description: 'Rol o permisos no encontrados' })
  async assignPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignPermissionsDto: AssignPermissionsDto,
  ) {
    return await this.rolesService.assignPermissions(id, assignPermissionsDto.permissionIds);
  }

  @Delete(':id/permissions')
  @Roles('admin')
  @ApiOperation({ summary: 'Remover permisos de un rol', description: 'Remueve permisos específicos de un rol.' })
  @ApiParam({ name: 'id', description: 'ID del rol', type: Number })
  @ApiResponse({ status: 200, description: 'Permisos removidos exitosamente' })
  @ApiResponse({ status: 403, description: 'Sin permiso' })
  @ApiResponse({ status: 404, description: 'Rol no encontrado' })
  async removePermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignPermissionsDto: AssignPermissionsDto,
  ) {
    return await this.rolesService.removePermissions(id, assignPermissionsDto.permissionIds);
  }
}
