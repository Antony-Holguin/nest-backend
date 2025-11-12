import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('permissions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @Roles('admin')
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
  async findAll(@Query('category') category?: string) {
    if (category) {
      return await this.permissionsService.findByCategory(category);
    }
    return await this.permissionsService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'moderator')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.permissionsService.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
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
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.permissionsService.remove(id);
  }
}
