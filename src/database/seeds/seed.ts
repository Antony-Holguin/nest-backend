import { AppDataSource } from '../../data-source';
import { Permission } from '../../permissions/entities/permission.entity';
import { Role } from '../../roles/entities/role.entity';

// Definición de permisos por categoría
const permissionsData = [
  // Posts permissions
  { name: 'Ver Posts', slug: 'view:posts', description: 'Permite ver todos los posts', category: 'posts' },
  { name: 'Crear Posts', slug: 'create:posts', description: 'Permite crear nuevos posts', category: 'posts' },
  { name: 'Editar Posts', slug: 'edit:posts', description: 'Permite editar posts existentes', category: 'posts' },
  { name: 'Eliminar Posts', slug: 'delete:posts', description: 'Permite eliminar posts', category: 'posts' },
  { name: 'Publicar Posts', slug: 'publish:posts', description: 'Permite publicar o despublicar posts', category: 'posts' },

  // Users permissions
  { name: 'Ver Usuarios', slug: 'view:users', description: 'Permite ver la lista de usuarios', category: 'users' },
  { name: 'Crear Usuarios', slug: 'create:users', description: 'Permite crear nuevos usuarios', category: 'users' },
  { name: 'Editar Usuarios', slug: 'edit:users', description: 'Permite editar usuarios existentes', category: 'users' },
  { name: 'Eliminar Usuarios', slug: 'delete:users', description: 'Permite eliminar usuarios', category: 'users' },

  // Roles permissions
  { name: 'Ver Roles', slug: 'view:roles', description: 'Permite ver roles', category: 'roles' },
  { name: 'Crear Roles', slug: 'create:roles', description: 'Permite crear nuevos roles', category: 'roles' },
  { name: 'Editar Roles', slug: 'edit:roles', description: 'Permite editar roles existentes', category: 'roles' },
  { name: 'Eliminar Roles', slug: 'delete:roles', description: 'Permite eliminar roles', category: 'roles' },
  { name: 'Asignar Permisos', slug: 'assign:permissions', description: 'Permite asignar permisos a roles', category: 'roles' },

  // Permissions permissions
  { name: 'Ver Permisos', slug: 'view:permissions', description: 'Permite ver permisos', category: 'permissions' },
  { name: 'Crear Permisos', slug: 'create:permissions', description: 'Permite crear nuevos permisos', category: 'permissions' },
  { name: 'Editar Permisos', slug: 'edit:permissions', description: 'Permite editar permisos existentes', category: 'permissions' },
  { name: 'Eliminar Permisos', slug: 'delete:permissions', description: 'Permite eliminar permisos', category: 'permissions' },
];

// Definición de roles
const rolesData = [
  {
    name: 'Administrador',
    slug: 'admin',
    description: 'Acceso completo al sistema',
    isSystem: true,
    permissions: [
      'view:posts', 'create:posts', 'edit:posts', 'delete:posts', 'publish:posts',
      'view:users', 'create:users', 'edit:users', 'delete:users',
      'view:roles', 'create:roles', 'edit:roles', 'delete:roles', 'assign:permissions',
      'view:permissions', 'create:permissions', 'edit:permissions', 'delete:permissions',
    ],
  },
  {
    name: 'Moderador',
    slug: 'moderator',
    description: 'Puede moderar contenido y gestionar usuarios',
    isSystem: true,
    permissions: [
      'view:posts', 'create:posts', 'edit:posts', 'delete:posts', 'publish:posts',
      'view:users', 'edit:users',
      'view:roles', 'view:permissions',
    ],
  },
  {
    name: 'Editor',
    slug: 'editor',
    description: 'Puede crear y editar posts',
    isSystem: true,
    permissions: [
      'view:posts', 'create:posts', 'edit:posts', 'publish:posts',
    ],
  },
  {
    name: 'Usuario',
    slug: 'user',
    description: 'Rol básico para usuarios registrados',
    isSystem: true,
    permissions: [
      'view:posts', 'create:posts',
    ],
  },
];

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('📦 Conexión a la base de datos establecida');

    const permissionRepository = AppDataSource.getRepository(Permission);
    const roleRepository = AppDataSource.getRepository(Role);

    // Limpiar datos existentes (opcional)
    console.log('🗑️  Limpiando datos existentes...');
    await roleRepository.query('DELETE FROM user_roles');
    await roleRepository.query('DELETE FROM role_permissions');
    await roleRepository.query('DELETE FROM roles');
    await roleRepository.query('DELETE FROM permissions');

    // Crear permisos
    console.log('🔐 Creando permisos...');
    const permissions: Permission[] = [];
    for (const permData of permissionsData) {
      const permission = permissionRepository.create(permData);
      const savedPermission = await permissionRepository.save(permission);
      permissions.push(savedPermission);
      console.log(`  ✅ Permiso creado: ${savedPermission.name}`);
    }

    // Crear roles con sus permisos
    console.log('\n👥 Creando roles...');
    for (const roleData of rolesData) {
      const rolePermissions = permissions.filter(p =>
        roleData.permissions.includes(p.slug)
      );

      const role = roleRepository.create({
        name: roleData.name,
        slug: roleData.slug,
        description: roleData.description,
        isSystem: roleData.isSystem,
        permissions: rolePermissions,
      });

      const savedRole = await roleRepository.save(role);
      console.log(`  ✅ Rol creado: ${savedRole.name} con ${rolePermissions.length} permisos`);
    }

    console.log('\n✨ Seed completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log(`  - ${permissions.length} permisos creados`);
    console.log(`  - ${rolesData.length} roles creados`);

  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    throw error;
  } finally {
    await AppDataSource.destroy();
  }
}

seed();
