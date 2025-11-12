import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(name: string, slug: string, description?: string, category?: string) {
    const existingPermission = await this.permissionRepository.findOne({
      where: [{ name }, { slug }],
    });

    if (existingPermission) {
      throw new ConflictException('Ya existe un permiso con ese nombre o slug');
    }

    const permission = this.permissionRepository.create({
      name,
      slug,
      category: category || 'general',
      ...(description && { description }),
    }) as Permission;

    return await this.permissionRepository.save(permission);
  }

  async findAll() {
    return await this.permissionRepository.find();
  }

  async findByCategory(category: string) {
    return await this.permissionRepository.find({
      where: { category },
    });
  }

  async findOne(id: number) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(`Permiso con ID ${id} no encontrado`);
    }

    return permission;
  }

  async findBySlug(slug: string) {
    const permission = await this.permissionRepository.findOne({
      where: { slug },
    });

    if (!permission) {
      throw new NotFoundException(`Permiso con slug ${slug} no encontrado`);
    }

    return permission;
  }

  async update(id: number, name?: string, slug?: string, description?: string, category?: string) {
    const permission = await this.findOne(id);

    if (name && name !== permission.name) {
      const existingPermission = await this.permissionRepository.findOne({ where: { name } });
      if (existingPermission) {
        throw new ConflictException('Ya existe un permiso con ese nombre');
      }
      permission.name = name;
    }

    if (slug && slug !== permission.slug) {
      const existingPermission = await this.permissionRepository.findOne({ where: { slug } });
      if (existingPermission) {
        throw new ConflictException('Ya existe un permiso con ese slug');
      }
      permission.slug = slug;
    }

    if (description !== undefined) {
      permission.description = description;
    }

    if (category !== undefined) {
      permission.category = category;
    }

    return await this.permissionRepository.save(permission);
  }

  async remove(id: number) {
    const permission = await this.findOne(id);
    await this.permissionRepository.remove(permission);
  }
}
