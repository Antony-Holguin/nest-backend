import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(name: string, slug: string, description?: string, permissionIds?: number[]) {
    const existingRole = await this.roleRepository.findOne({
      where: [{ name }, { slug }],
    });

    if (existingRole) {
      throw new ConflictException('Ya existe un rol con ese nombre o slug');
    }

    const role = this.roleRepository.create({
      name,
      slug,
      ...(description && { description }),
    }) as Role;

    if (permissionIds && permissionIds.length > 0) {
      const permissions = await this.permissionRepository.findBy({
        id: In(permissionIds),
      });
      role.permissions = permissions;
    }

    return await this.roleRepository.save(role);
  }

  async findAll() {
    return await this.roleRepository.find({
      relations: ['permissions'],
    });
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    }

    return role;
  }

  async findBySlug(slug: string) {
    const role = await this.roleRepository.findOne({
      where: { slug },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`Rol con slug ${slug} no encontrado`);
    }

    return role;
  }

  async update(id: number, name?: string, slug?: string, description?: string, permissionIds?: number[]) {
    const role = await this.findOne(id);

    if (role.isSystem) {
      throw new ConflictException('No se pueden modificar roles del sistema');
    }

    if (name && name !== role.name) {
      const existingRole = await this.roleRepository.findOne({ where: { name } });
      if (existingRole) {
        throw new ConflictException('Ya existe un rol con ese nombre');
      }
      role.name = name;
    }

    if (slug && slug !== role.slug) {
      const existingRole = await this.roleRepository.findOne({ where: { slug } });
      if (existingRole) {
        throw new ConflictException('Ya existe un rol con ese slug');
      }
      role.slug = slug;
    }

    if (description !== undefined) {
      role.description = description;
    }

    if (permissionIds !== undefined) {
      if (permissionIds.length > 0) {
        const permissions = await this.permissionRepository.findBy({
          id: In(permissionIds),
        });
        role.permissions = permissions;
      } else {
        role.permissions = [];
      }
    }

    return await this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);

    if (role.isSystem) {
      throw new ConflictException('No se pueden eliminar roles del sistema');
    }

    await this.roleRepository.remove(role);
  }

  async assignPermissions(roleId: number, permissionIds: number[]) {
    const role = await this.findOne(roleId);

    const permissions = await this.permissionRepository.findBy({
      id: In(permissionIds),
    });

    if (permissions.length !== permissionIds.length) {
      throw new NotFoundException('Algunos permisos no fueron encontrados');
    }

    role.permissions = permissions;
    return await this.roleRepository.save(role);
  }

  async removePermissions(roleId: number, permissionIds: number[]) {
    const role = await this.findOne(roleId);

    role.permissions = role.permissions.filter(
      (permission) => !permissionIds.includes(permission.id)
    );

    return await this.roleRepository.save(role);
  }
}
