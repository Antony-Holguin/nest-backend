import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Roles('admin')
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
  async findAll() {
    return await this.rolesService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'moderator')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.rolesService.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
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
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.rolesService.remove(id);
  }

  @Post(':id/permissions')
  @Roles('admin')
  async assignPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignPermissionsDto: AssignPermissionsDto,
  ) {
    return await this.rolesService.assignPermissions(id, assignPermissionsDto.permissionIds);
  }

  @Delete(':id/permissions')
  @Roles('admin')
  async removePermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignPermissionsDto: AssignPermissionsDto,
  ) {
    return await this.rolesService.removePermissions(id, assignPermissionsDto.permissionIds);
  }
}
