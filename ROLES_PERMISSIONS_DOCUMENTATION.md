# Documentación Completa: Sistema de Roles y Permisos Granulares

## Tabla de Contenidos

1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Entidades y Relaciones](#entidades-y-relaciones)
4. [Roles Predefinidos](#roles-predefinidos)
5. [Permisos Disponibles](#permisos-disponibles)
6. [Uso de Decoradores](#uso-de-decoradores)
7. [Guards de Seguridad](#guards-de-seguridad)
8. [API Endpoints](#api-endpoints)
9. [Ejemplos de Uso](#ejemplos-de-uso)
10. [Gestión Administrativa](#gestión-administrativa)
11. [Mejores Prácticas](#mejores-prácticas)

---

## Descripción General

El sistema implementa un modelo RBAC (Role-Based Access Control) granular con las siguientes características:

- **Roles predefinidos del sistema** (Administrador, Moderador, Editor, Usuario)
- **Permisos granulares** organizados por categorías
- **Relaciones many-to-many** entre usuarios, roles y permisos
- **Decoradores personalizados** para control de acceso declarativo
- **Guards reutilizables** para validación automática
- **Sistema de seed** para datos iniciales

### Ventajas

- **Flexibilidad**: Los permisos se asignan a nivel de rol, facilitando la gestión
- **Escalabilidad**: Fácil agregar nuevos roles y permisos sin modificar código
- **Granularidad**: Control fino sobre qué acciones puede realizar cada usuario
- **Mantenibilidad**: Código limpio y declarativo usando decoradores

---

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────┐
│                      Usuario                         │
│  - id, email, password, name                         │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ many-to-many
                   │
┌──────────────────▼──────────────────────────────────┐
│                       Rol                            │
│  - id, name, slug, description, isSystem            │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ many-to-many
                   │
┌──────────────────▼──────────────────────────────────┐
│                    Permiso                           │
│  - id, name, slug, description, category            │
└─────────────────────────────────────────────────────┘
```

### Flujo de Autorización

```
1. Usuario hace una petición HTTP
2. JwtAuthGuard valida el token JWT
3. JwtStrategy carga el usuario con sus roles y permisos
4. RolesGuard/PermissionsGuard verifica los requisitos del endpoint
5. Si tiene acceso → Procesa la petición
6. Si no tiene acceso → Retorna 403 Forbidden
```

---

## Entidades y Relaciones

### Entidad User

```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  name?: string;

  @ManyToMany(() => Role, role => role.users, { eager: true })
  @JoinTable({ name: 'user_roles' })
  roles: Role[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### Entidad Role

```typescript
@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'is_system', default: false })
  isSystem: boolean; // Roles del sistema no se pueden eliminar

  @ManyToMany(() => User, user => user.roles)
  users: User[];

  @ManyToMany(() => Permission, permission => permission.roles, { eager: true })
  @JoinTable({ name: 'role_permissions' })
  permissions: Permission[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

### Entidad Permission

```typescript
@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ default: 'general' })
  category: string; // Categoriza permisos por módulo

  @ManyToMany(() => Role, role => role.permissions)
  roles: Role[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

---

## Roles Predefinidos

El sistema incluye 4 roles predefinidos:

### 1. Administrador (`admin`)

- **Descripción**: Acceso completo al sistema
- **Permisos**: Todos los permisos disponibles
- **Uso**: Super usuarios, administradores del sistema
- **No se puede eliminar** (isSystem = true)

### 2. Moderador (`moderator`)

- **Descripción**: Puede moderar contenido y gestionar usuarios
- **Permisos**:
  - Posts: view, create, edit, delete, publish
  - Usuarios: view, edit
  - Roles: view
  - Permisos: view
- **Uso**: Moderadores de contenido
- **No se puede eliminar** (isSystem = true)

### 3. Editor (`editor`)

- **Descripción**: Puede crear y editar posts
- **Permisos**:
  - Posts: view, create, edit, publish
- **Uso**: Editores de contenido, creadores
- **No se puede eliminar** (isSystem = true)

### 4. Usuario (`user`)

- **Descripción**: Rol básico para usuarios registrados
- **Permisos**:
  - Posts: view, create
- **Uso**: Usuarios estándar (asignado por defecto en registro)
- **No se puede eliminar** (isSystem = true)

---

## Permisos Disponibles

Los permisos están organizados en **4 categorías**:

### Categoría: Posts

| Permiso | Slug | Descripción |
|---------|------|-------------|
| Ver Posts | `view:posts` | Permite ver todos los posts |
| Crear Posts | `create:posts` | Permite crear nuevos posts |
| Editar Posts | `edit:posts` | Permite editar posts existentes |
| Eliminar Posts | `delete:posts` | Permite eliminar posts |
| Publicar Posts | `publish:posts` | Permite publicar/despublicar posts |

### Categoría: Users

| Permiso | Slug | Descripción |
|---------|------|-------------|
| Ver Usuarios | `view:users` | Permite ver la lista de usuarios |
| Crear Usuarios | `create:users` | Permite crear nuevos usuarios |
| Editar Usuarios | `edit:users` | Permite editar usuarios existentes |
| Eliminar Usuarios | `delete:users` | Permite eliminar usuarios |

### Categoría: Roles

| Permiso | Slug | Descripción |
|---------|------|-------------|
| Ver Roles | `view:roles` | Permite ver roles |
| Crear Roles | `create:roles` | Permite crear nuevos roles |
| Editar Roles | `edit:roles` | Permite editar roles existentes |
| Eliminar Roles | `delete:roles` | Permite eliminar roles |
| Asignar Permisos | `assign:permissions` | Permite asignar permisos a roles |

### Categoría: Permissions

| Permiso | Slug | Descripción |
|---------|------|-------------|
| Ver Permisos | `view:permissions` | Permite ver permisos |
| Crear Permisos | `create:permissions` | Permite crear nuevos permisos |
| Editar Permisos | `edit:permissions` | Permite editar permisos existentes |
| Eliminar Permisos | `delete:permissions` | Permite eliminar permisos |

---

## Uso de Decoradores

### Decorador `@Roles()`

Verifica que el usuario tenga **al menos uno** de los roles especificados.

```typescript
import { Roles } from './auth/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {

  @Get('dashboard')
  @Roles('admin', 'moderator') // Requiere rol admin O moderator
  getDashboard() {
    return { message: 'Dashboard de administración' };
  }
}
```

### Decorador `@Permissions()`

Verifica que el usuario tenga **todos** los permisos especificados.

```typescript
import { Permissions } from './auth/decorators/permissions.decorator';

@Controller('posts')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PostsController {

  @Post()
  @Permissions('create:posts') // Requiere permiso create:posts
  create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @Delete(':id')
  @Permissions('delete:posts', 'view:posts') // Requiere AMBOS permisos
  remove(@Param('id') id: number) {
    return this.postsService.remove(id);
  }
}
```

### Decorador `@Public()`

Marca un endpoint como público (sin autenticación requerida).

```typescript
import { Public } from './auth/decorators/public.decorator';

@Controller('posts')
@UseGuards(JwtAuthGuard) // Guard global del controlador
export class PostsController {

  @Public() // Este endpoint NO requiere autenticación
  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Post() // Este endpoint SÍ requiere autenticación
  create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }
}
```

---

## Guards de Seguridad

### 1. JwtAuthGuard

```typescript
// Valida el token JWT y carga el usuario
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req) {
  return req.user; // Usuario autenticado
}
```

### 2. RolesGuard

```typescript
// Verifica que el usuario tenga uno de los roles especificados
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'moderator')
@Get('admin-only')
adminEndpoint() {
  // Solo accesible por admin o moderator
}
```

### 3. PermissionsGuard

```typescript
// Verifica que el usuario tenga todos los permisos especificados
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Permissions('edit:posts', 'publish:posts')
@Put(':id')
updatePost() {
  // Solo accesible si tiene ambos permisos
}
```

### Combinación de Guards

Puedes combinar guards para máxima seguridad:

```typescript
@Controller('sensitive')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class SensitiveController {

  @Post()
  @Roles('admin')
  @Permissions('create:sensitive', 'view:sensitive')
  create() {
    // Requiere:
    // 1. Token JWT válido
    // 2. Rol de admin
    // 3. Ambos permisos: create:sensitive Y view:sensitive
  }
}
```

---

## API Endpoints

### Endpoints de Roles

#### Listar todos los roles
```
GET /roles
Requiere: admin, moderator
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Administrador",
    "slug": "admin",
    "description": "Acceso completo al sistema",
    "isSystem": true,
    "permissions": [
      {
        "id": 1,
        "name": "Ver Posts",
        "slug": "view:posts",
        "category": "posts"
      }
    ]
  }
]
```

#### Obtener un rol específico
```
GET /roles/:id
Requiere: admin, moderator
```

#### Crear un nuevo rol
```
POST /roles
Requiere: admin
```

**Request Body:**
```json
{
  "name": "Content Manager",
  "slug": "content-manager",
  "description": "Gestiona todo el contenido",
  "permissionIds": [1, 2, 3, 4, 5]
}
```

#### Actualizar un rol
```
PUT /roles/:id
Requiere: admin
```

**Request Body:**
```json
{
  "name": "Nuevo Nombre",
  "slug": "nuevo-slug",
  "description": "Nueva descripción",
  "permissionIds": [1, 2, 3]
}
```

#### Eliminar un rol
```
DELETE /roles/:id
Requiere: admin
```

**Nota:** No se pueden eliminar roles del sistema (isSystem = true)

#### Asignar permisos a un rol
```
POST /roles/:id/permissions
Requiere: admin
```

**Request Body:**
```json
{
  "permissionIds": [1, 2, 3, 4]
}
```

#### Remover permisos de un rol
```
DELETE /roles/:id/permissions
Requiere: admin
```

**Request Body:**
```json
{
  "permissionIds": [1, 2]
}
```

### Endpoints de Permisos

#### Listar todos los permisos
```
GET /permissions
Requiere: admin, moderator
```

**Query Parameters:**
- `category` (opcional): Filtrar por categoría

```bash
GET /permissions?category=posts
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Ver Posts",
    "slug": "view:posts",
    "description": "Permite ver todos los posts",
    "category": "posts",
    "createdAt": "2025-11-11T20:00:00.000Z"
  }
]
```

#### Obtener un permiso específico
```
GET /permissions/:id
Requiere: admin, moderator
```

#### Crear un nuevo permiso
```
POST /permissions
Requiere: admin
```

**Request Body:**
```json
{
  "name": "Exportar Reportes",
  "slug": "export:reports",
  "description": "Permite exportar reportes del sistema",
  "category": "reports"
}
```

#### Actualizar un permiso
```
PUT /permissions/:id
Requiere: admin
```

#### Eliminar un permiso
```
DELETE /permissions/:id
Requiere: admin
```

---

## Ejemplos de Uso

### Ejemplo 1: Proteger un Controlador Completo con Roles

```typescript
import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { Roles } from './auth/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin') // Todo el controlador requiere rol admin
export class AdminController {

  @Get('users')
  listUsers() {
    return 'Lista de usuarios';
  }

  @Get('stats')
  getStatistics() {
    return 'Estadísticas del sistema';
  }
}
```

### Ejemplo 2: Permisos Granulares en Endpoints Específicos

```typescript
import { Controller, Get, Post, Put, Delete, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { PermissionsGuard } from './auth/guards/permissions.guard';
import { Permissions } from './auth/decorators/permissions.decorator';
import { Public } from './auth/decorators/public.decorator';

@Controller('articles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ArticlesController {

  @Public() // Endpoint público
  @Get()
  findAll() {
    return 'Lista pública de artículos';
  }

  @Post()
  @Permissions('create:posts')
  create() {
    return 'Crear artículo';
  }

  @Put(':id')
  @Permissions('edit:posts')
  update() {
    return 'Actualizar artículo';
  }

  @Delete(':id')
  @Permissions('delete:posts')
  remove() {
    return 'Eliminar artículo';
  }
}
```

### Ejemplo 3: Mixto - Roles Y Permisos

```typescript
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class ReportsController {

  @Get()
  @Roles('admin', 'moderator') // Requiere uno de estos roles
  @Permissions('view:reports') // Y este permiso
  list() {
    return 'Lista de reportes';
  }

  @Post('generate')
  @Roles('admin')
  @Permissions('create:reports', 'export:reports') // Requiere ambos
  generate() {
    return 'Generar reporte';
  }
}
```

### Ejemplo 4: Acceder a Usuario y Roles en el Controlador

```typescript
@Controller('profile')
export class ProfileController {

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Request() req) {
    const user = req.user;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles.map(role => ({
        name: role.name,
        slug: role.slug,
        permissions: role.permissions.map(p => p.slug)
      }))
    };
  }
}
```

---

## Gestión Administrativa

### Asignar Roles a Usuarios

No hay un endpoint específico para esto en el código actual, pero puedes crear uno fácilmente:

```typescript
// users.service.ts
async assignRole(userId: number, roleSlug: string) {
  const user = await this.userRepository.findOne({
    where: { id: userId },
    relations: ['roles']
  });

  const role = await this.roleRepository.findOne({
    where: { slug: roleSlug }
  });

  if (!user.roles.some(r => r.id === role.id)) {
    user.roles.push(role);
    await this.userRepository.save(user);
  }

  return user;
}

// users.controller.ts
@Post(':userId/roles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
async assignRole(
  @Param('userId') userId: number,
  @Body('roleSlug') roleSlug: string
) {
  return this.usersService.assignRole(userId, roleSlug);
}
```

### Remover Roles de Usuarios

```typescript
async removeRole(userId: number, roleSlug: string) {
  const user = await this.userRepository.findOne({
    where: { id: userId },
    relations: ['roles']
  });

  user.roles = user.roles.filter(r => r.slug !== roleSlug);
  await this.userRepository.save(user);

  return user;
}
```

### Crear Roles Personalizados

```bash
POST /roles
Content-Type: application/json
Authorization: Bearer <admin_token>

{
  "name": "SEO Specialist",
  "slug": "seo-specialist",
  "description": "Especialista en optimización SEO",
  "permissionIds": [1, 2, 3]
}
```

### Listar Usuarios con Roles

```typescript
@Get('users-with-roles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
async getUsersWithRoles() {
  return this.userRepository.find({
    relations: ['roles', 'roles.permissions']
  });
}
```

---

## Mejores Prácticas

### 1. Usar Permisos en Lugar de Roles Cuando Sea Posible

**✅ Bueno:**
```typescript
@Permissions('edit:posts')
@Put(':id')
updatePost() {
  // Más granular y flexible
}
```

**❌ Evitar:**
```typescript
@Roles('admin', 'editor', 'moderator')
@Put(':id')
updatePost() {
  // Menos flexible, más mantenimiento
}
```

### 2. Agrupar Permisos por Categoría

Mantén una convención de nombrado consistente:
- `view:resource`
- `create:resource`
- `edit:resource`
- `delete:resource`
- `publish:resource`

### 3. Usar Guards a Nivel de Controlador

```typescript
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  // Todos los endpoints requieren rol admin automáticamente
}
```

### 4. Documentar Permisos Requeridos

```typescript
/**
 * Actualiza un post existente
 * @requires permiso edit:posts
 * @param id ID del post
 * @param dto Datos actualizados
 */
@Put(':id')
@Permissions('edit:posts')
update(@Param('id') id: number, @Body() dto: UpdatePostDto) {
  return this.postsService.update(id, dto);
}
```

### 5. No Hardcodear Slugs - Usar Constantes

```typescript
// constants/permissions.ts
export const PERMISSIONS = {
  POSTS: {
    VIEW: 'view:posts',
    CREATE: 'create:posts',
    EDIT: 'edit:posts',
    DELETE: 'delete:posts',
  },
  USERS: {
    VIEW: 'view:users',
    CREATE: 'create:users',
    EDIT: 'edit:users',
    DELETE: 'delete:users',
  }
} as const;

// Uso
@Permissions(PERMISSIONS.POSTS.EDIT)
@Put(':id')
updatePost() {
  // ...
}
```

### 6. Validar Permisos en el Servicio para Lógica Compleja

```typescript
// posts.service.ts
async updatePost(id: number, userId: number, dto: UpdatePostDto) {
  const post = await this.findOne(id);
  const user = await this.userService.findOne(userId);

  // Lógica personalizada: solo el autor o admin pueden editar
  const canEdit = post.authorId === userId ||
                  user.roles.some(r => r.slug === 'admin');

  if (!canEdit) {
    throw new ForbiddenException('No tienes permiso para editar este post');
  }

  return this.postRepository.save({ ...post, ...dto });
}
```

### 7. Logging y Auditoría

```typescript
@Post()
@Permissions('create:posts')
async create(@Body() dto: CreatePostDto, @Request() req) {
  const user = req.user;

  this.logger.log(`Usuario ${user.email} creando post`, 'PostsController');

  const post = await this.postsService.create(dto);

  // Guardar en log de auditoría
  await this.auditService.log({
    action: 'CREATE_POST',
    userId: user.id,
    resourceId: post.id,
    timestamp: new Date()
  });

  return post;
}
```

### 8. Testing

```typescript
describe('PostsController with Permissions', () => {
  it('should allow creating post with create:posts permission', async () => {
    const user = createMockUser(['user'], ['create:posts']);

    const result = await controller.create(createPostDto, { user });

    expect(result).toBeDefined();
  });

  it('should deny creating post without permission', async () => {
    const user = createMockUser(['user'], []); // Sin permisos

    await expect(
      controller.create(createPostDto, { user })
    ).rejects.toThrow(ForbiddenException);
  });
});
```

---

## Comandos Útiles

### Ejecutar Seed de Roles y Permisos
```bash
npm run seed
```

### Revertir Migraciones
```bash
npm run migration:revert
```

### Ejecutar Migraciones
```bash
npm run migration:run
```

### Crear Nueva Migración
```bash
npm run migration:create src/migrations/MiNuevaMigracion
```

---

## Solución de Problemas

### Error: "Rol por defecto no encontrado"

**Causa**: No se ha ejecutado el seed

**Solución**:
```bash
npm run seed
```

### Error: "No tienes permiso"

**Verificar**:
1. El usuario tiene el rol correcto
2. El rol tiene el permiso necesario
3. El slug del permiso está escrito correctamente

### Debugging de Permisos

```typescript
@Get('debug-permissions')
@UseGuards(JwtAuthGuard)
debugPermissions(@Request() req) {
  const user = req.user;

  const permissions = [];
  user.roles.forEach(role => {
    role.permissions.forEach(perm => {
      permissions.push({
        role: role.slug,
        permission: perm.slug
      });
    });
  });

  return {
    user: user.email,
    roles: user.roles.map(r => r.slug),
    permissions
  };
}
```

---

## Conclusión

Este sistema de roles y permisos proporciona:

- ✅ Control de acceso granular y flexible
- ✅ Fácil mantenimiento y escalabilidad
- ✅ Código limpio y declarativo
- ✅ Seguridad robusta
- ✅ Auditoría y trazabilidad

Para más información o dudas, consulta el código fuente o el equipo de desarrollo.
