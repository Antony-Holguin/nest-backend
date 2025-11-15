# Documentación de Repositorios TypeORM

## Índice
1. [Introducción](#introducción)
2. [¿Qué es un Repository?](#qué-es-un-repository)
3. [Configuración y Uso Básico](#configuración-y-uso-básico)
4. [Métodos Principales](#métodos-principales)
5. [Operadores y Consultas Avanzadas](#operadores-y-consultas-avanzadas)
6. [Trabajando con Relaciones](#trabajando-con-relaciones)
7. [Ejemplos Prácticos del Proyecto](#ejemplos-prácticos-del-proyecto)
8. [Patrones y Mejores Prácticas](#patrones-y-mejores-prácticas)
9. [Comparación con SQL Directo](#comparación-con-sql-directo)
10. [Query Builder Avanzado](#query-builder-avanzado)
11. [Troubleshooting](#troubleshooting)

---

## Introducción

En este proyecto utilizamos **TypeORM** como ORM (Object-Relational Mapping) para interactuar con la base de datos PostgreSQL. El componente central de TypeORM es el **Repository Pattern**, que proporciona una capa de abstracción entre la lógica de negocio y la base de datos.

### ¿Por qué Repositories?

- ✅ **Abstracción**: No necesitas escribir SQL directamente
- ✅ **Seguridad**: Protección automática contra SQL injection
- ✅ **Tipado**: TypeScript verifica tus consultas en tiempo de compilación
- ✅ **Mantenibilidad**: Código más limpio y fácil de mantener
- ✅ **Portabilidad**: Cambiar de base de datos sin reescribir código
- ✅ **Reutilización**: Métodos comunes disponibles para todas las entidades

---

## ¿Qué es un Repository?

Un **Repository** es un objeto que encapsula la lógica de acceso a datos para una entidad específica. Actúa como una colección en memoria de objetos de dominio.

### Analogía Simple

Piensa en un Repository como un **bibliotecario**:

- 📚 **Base de datos** = Biblioteca con miles de libros
- 📖 **Entidad** = Un tipo específico de libro (novelas, científicos, etc.)
- 👤 **Repository** = Bibliotecario que sabe exactamente dónde encontrar, guardar y organizar ese tipo de libros
- 💼 **Servicio** = Tú, que le pides al bibliotecario lo que necesitas

```typescript
// Tú (servicio) le pides al bibliotecario (repository)
const libro = await bibliotecario.findOne({ titulo: 'TypeORM Guide' });

// El bibliotecario va, busca en la biblioteca (DB) y te lo trae
```

---

## Configuración y Uso Básico

### 1. Definir una Entidad

Primero necesitas una entidad que represente una tabla en la base de datos:

```typescript
// src/posts/entities/post.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('posts')  // Nombre de la tabla
export class Post {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column('text')
  content!: string;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
```

### 2. Inyectar el Repository en un Servicio

```typescript
// src/posts/posts.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)                    // 1. Decorador de inyección
    private postRepository: Repository<Post>,  // 2. Propiedad privada tipada
  ) {}

  // Ahora puedes usar this.postRepository en todos los métodos
  async getAllPosts() {
    return await this.postRepository.find();
  }
}
```

### 3. Registrar el Repository en el Módulo

```typescript
// src/posts/posts.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Post])  // Registra el repositorio de Post
  ],
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
```

---

## Métodos Principales

### 1. `create()` - Crear Instancia (No guarda en DB)

Crea una instancia de la entidad en memoria sin guardarla en la base de datos.

```typescript
// Ubicación en el proyecto: src/posts/posts.service.ts:16
const post = this.postRepository.create({
  title: 'Mi Post',
  content: 'Contenido del post'
});

console.log(post.id); // undefined (aún no tiene ID)
```

**SQL Generado:** Ninguno (solo en memoria)

**Cuándo usar:**
- Cuando necesitas validar datos antes de guardar
- Para aplicar lógica de negocio a la instancia
- Siempre va seguido de `save()` para persistir

### 2. `save()` - Guardar o Actualizar

Inserta un nuevo registro o actualiza uno existente.

```typescript
// Ubicación: src/posts/posts.service.ts:17
const savedPost = await this.postRepository.save(post);
console.log(savedPost.id); // 1 (ahora tiene ID)
```

**SQL Generado:**
```sql
-- Si NO tiene ID (INSERT)
INSERT INTO posts (title, content, is_active, created_at)
VALUES ('Mi Post', 'Contenido del post', true, NOW())
RETURNING *;

-- Si tiene ID (UPDATE)
UPDATE posts
SET title = 'Mi Post', content = 'Contenido actualizado'
WHERE id = 1;
```

**Características importantes:**
- ✅ Puede guardar múltiples entidades: `save([post1, post2, post3])`
- ✅ Retorna la entidad guardada con el ID generado
- ✅ Actualiza automáticamente si la entidad tiene ID

### 3. `find()` - Buscar Múltiples Registros

Busca todos los registros que cumplan con las condiciones.

```typescript
// Sin condiciones - Ubicación: src/posts/posts.service.ts:21
const allPosts = await this.postRepository.find();

// Con condiciones - Ubicación: src/posts/posts.service.ts:44
const activePosts = await this.postRepository.find({
  where: { isActive: true }
});

// Con múltiples condiciones (AND)
const posts = await this.postRepository.find({
  where: {
    isActive: true,
    title: 'TypeORM Guide'
  }
});

// Con opciones adicionales
const posts = await this.postRepository.find({
  where: { isActive: true },
  order: { createdAt: 'DESC' },
  take: 10,  // LIMIT 10
  skip: 0,   // OFFSET 0
});
```

**SQL Generado:**
```sql
-- find()
SELECT * FROM posts;

-- find({ where: { isActive: true } })
SELECT * FROM posts WHERE is_active = true;

-- Con order, take y skip
SELECT * FROM posts
WHERE is_active = true
ORDER BY created_at DESC
LIMIT 10 OFFSET 0;
```

### 4. `findOne()` - Buscar Un Solo Registro

Busca el primer registro que cumpla con las condiciones.

```typescript
// Ubicación: src/posts/posts.service.ts:25
const post = await this.postRepository.findOne({
  where: { id: 1 }
});

// Retorna null si no encuentra
if (!post) {
  throw new NotFoundException('Post no encontrado');
}
```

**SQL Generado:**
```sql
SELECT * FROM posts WHERE id = 1 LIMIT 1;
```

**⚠️ Importante:**
- Retorna `null` si no encuentra (NO lanza excepción)
- Solo retorna UN registro (el primero que encuentre)
- Es responsabilidad del desarrollador manejar el caso `null`

### 5. `findBy()` - Buscar por Condiciones (Sintaxis Corta)

Similar a `find()` pero con sintaxis más simple para condiciones básicas.

```typescript
// Ubicación: src/roles/roles.service.ts:32
const permissions = await this.permissionRepository.findBy({
  category: 'posts'
});

// Es equivalente a:
const permissions = await this.permissionRepository.find({
  where: { category: 'posts' }
});
```

**Cuándo usar:**
- Para búsquedas simples por columnas
- Cuando no necesitas opciones adicionales (order, take, skip, etc.)

### 6. `findOneBy()` - Buscar Uno por Condiciones

Versión corta de `findOne()` para condiciones simples.

```typescript
const post = await this.postRepository.findOneBy({ id: 1 });

// Es equivalente a:
const post = await this.postRepository.findOne({ where: { id: 1 } });
```

### 7. `findAndCount()` - Buscar con Conteo Total

Útil para paginación - retorna los registros Y el total.

```typescript
const [posts, total] = await this.postRepository.findAndCount({
  where: { isActive: true },
  take: 10,
  skip: 0,
});

console.log(`Mostrando ${posts.length} de ${total} posts activos`);
```

**SQL Generado:**
```sql
-- Primera consulta para los datos
SELECT * FROM posts WHERE is_active = true LIMIT 10 OFFSET 0;

-- Segunda consulta para el conteo
SELECT COUNT(*) FROM posts WHERE is_active = true;
```

### 8. `count()` - Contar Registros

Cuenta cuántos registros cumplen con las condiciones.

```typescript
const totalActivePosts = await this.postRepository.count({
  where: { isActive: true }
});
```

**SQL Generado:**
```sql
SELECT COUNT(*) FROM posts WHERE is_active = true;
```

### 9. `update()` - Actualizar por Condición

Actualiza registros directamente sin cargarlos primero.

```typescript
// Actualizar por ID
await this.postRepository.update(
  { id: 1 },                    // Condición WHERE
  { title: 'Nuevo título' }     // Datos a actualizar
);

// Actualizar múltiples
await this.postRepository.update(
  { isActive: false },          // WHERE is_active = false
  { isActive: true }            // SET is_active = true
);
```

**SQL Generado:**
```sql
UPDATE posts SET title = 'Nuevo título' WHERE id = 1;
UPDATE posts SET is_active = true WHERE is_active = false;
```

**⚠️ Importante:**
- NO ejecuta hooks de la entidad (@BeforeUpdate, etc.)
- NO carga la entidad en memoria
- Más eficiente para actualizaciones masivas

### 10. `delete()` - Eliminar por Condición

Elimina registros directamente por condición.

```typescript
// Eliminar por ID
await this.postRepository.delete({ id: 1 });

// Eliminar múltiples
await this.postRepository.delete({ isActive: false });
```

**SQL Generado:**
```sql
DELETE FROM posts WHERE id = 1;
DELETE FROM posts WHERE is_active = false;
```

### 11. `remove()` - Eliminar Entidades Cargadas

Elimina una o varias entidades que ya has cargado.

```typescript
// Ubicación: src/posts/posts.service.ts:40
const post = await this.postRepository.findOne({ where: { id: 1 } });
await this.postRepository.remove(post);

// Múltiples entidades
await this.postRepository.remove([post1, post2, post3]);
```

**Diferencia con `delete()`:**
- ✅ Ejecuta hooks de la entidad (@BeforeRemove, etc.)
- ✅ Verifica que la entidad exista
- ❌ Menos eficiente (requiere cargar la entidad primero)

### 12. `exist()` - Verificar Existencia

Verifica si existe al menos un registro que cumpla las condiciones.

```typescript
const exists = await this.postRepository.exist({
  where: { title: 'TypeORM Guide' }
});

if (exists) {
  throw new ConflictException('Ya existe un post con ese título');
}
```

**SQL Generado:**
```sql
SELECT 1 FROM posts WHERE title = 'TypeORM Guide' LIMIT 1;
```

---

## Operadores y Consultas Avanzadas

TypeORM proporciona operadores especiales para consultas más complejas.

### Importar Operadores

```typescript
import {
  Not,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Equal,
  Like,
  ILike,
  Between,
  In,
  Any,
  IsNull,
  Raw
} from 'typeorm';
```

### `In()` - Buscar en Lista de Valores

```typescript
// Ubicación: src/roles/roles.service.ts:32-34
import { In } from 'typeorm';

const permissions = await this.permissionRepository.findBy({
  id: In([1, 2, 3, 4, 5])
});
```

**SQL Generado:**
```sql
SELECT * FROM permissions WHERE id IN (1, 2, 3, 4, 5);
```

**Casos de uso comunes:**
- Buscar múltiples IDs
- Filtrar por lista de categorías
- Buscar múltiples slugs

### `Not()` - Negación

```typescript
import { Not } from 'typeorm';

const posts = await this.postRepository.find({
  where: { isActive: Not(true) }
});

// Combinado con In()
const posts = await this.postRepository.find({
  where: { id: Not(In([1, 2, 3])) }
});
```

**SQL Generado:**
```sql
SELECT * FROM posts WHERE is_active != true;
SELECT * FROM posts WHERE id NOT IN (1, 2, 3);
```

### `Like()` y `ILike()` - Búsqueda de Texto

```typescript
import { Like, ILike } from 'typeorm';

// Like (case-sensitive)
const posts = await this.postRepository.find({
  where: { title: Like('%TypeORM%') }
});

// ILike (case-insensitive) - PostgreSQL
const posts = await this.postRepository.find({
  where: { title: ILike('%typeorm%') }
});
```

**SQL Generado:**
```sql
-- Like
SELECT * FROM posts WHERE title LIKE '%TypeORM%';

-- ILike (PostgreSQL)
SELECT * FROM posts WHERE title ILIKE '%typeorm%';
```

### `Between()` - Rango de Valores

```typescript
import { Between } from 'typeorm';

const recentPosts = await this.postRepository.find({
  where: {
    createdAt: Between(
      new Date('2025-01-01'),
      new Date('2025-12-31')
    )
  }
});
```

**SQL Generado:**
```sql
SELECT * FROM posts
WHERE created_at BETWEEN '2025-01-01' AND '2025-12-31';
```

### `MoreThan()`, `LessThan()` - Comparaciones

```typescript
import { MoreThan, LessThan, MoreThanOrEqual } from 'typeorm';

// Mayor que
const posts = await this.postRepository.find({
  where: { id: MoreThan(100) }
});

// Menor o igual que
const posts = await this.postRepository.find({
  where: { id: LessThanOrEqual(50) }
});
```

**SQL Generado:**
```sql
SELECT * FROM posts WHERE id > 100;
SELECT * FROM posts WHERE id <= 50;
```

### `IsNull()` - Valores NULL

```typescript
import { IsNull, Not } from 'typeorm';

// Posts sin descripción
const posts = await this.postRepository.find({
  where: { description: IsNull() }
});

// Posts con descripción
const posts = await this.postRepository.find({
  where: { description: Not(IsNull()) }
});
```

**SQL Generado:**
```sql
SELECT * FROM posts WHERE description IS NULL;
SELECT * FROM posts WHERE description IS NOT NULL;
```

### `Raw()` - SQL Personalizado

Para casos complejos que no cubren los operadores estándar.

```typescript
import { Raw } from 'typeorm';

const posts = await this.postRepository.find({
  where: {
    title: Raw(alias => `LOWER(${alias}) LIKE LOWER(:title)`, {
      title: '%typeorm%'
    })
  }
});
```

**SQL Generado:**
```sql
SELECT * FROM posts WHERE LOWER(title) LIKE LOWER('%typeorm%');
```

**⚠️ Advertencia:** Ten cuidado con SQL injection al usar `Raw()`

### Combinar Múltiples Condiciones

#### AND (objeto simple)

```typescript
const posts = await this.postRepository.find({
  where: {
    isActive: true,
    category: 'tutorial'
  }
});
```

**SQL:** `WHERE is_active = true AND category = 'tutorial'`

#### OR (array de condiciones)

```typescript
// Ubicación: src/roles/roles.service.ts:17-19
const role = await this.roleRepository.findOne({
  where: [
    { name: 'admin' },
    { slug: 'admin' }
  ]
});
```

**SQL:** `WHERE name = 'admin' OR slug = 'admin'`

#### Combinación AND + OR

```typescript
const posts = await this.postRepository.find({
  where: [
    { isActive: true, category: 'tutorial' },
    { isActive: true, category: 'guide' }
  ]
});
```

**SQL:** `WHERE (is_active = true AND category = 'tutorial') OR (is_active = true AND category = 'guide')`

---

## Trabajando con Relaciones

Las relaciones son uno de los aspectos más poderosos de TypeORM.

### Cargar Relaciones con `relations`

```typescript
// Ubicación: src/roles/roles.service.ts:42-44
const roles = await this.roleRepository.find({
  relations: ['permissions']
});

// Cargar múltiples relaciones
const users = await this.userRepository.find({
  relations: ['roles', 'posts']
});

// Relaciones anidadas
const users = await this.userRepository.find({
  relations: ['roles', 'roles.permissions']
});
```

**SQL Generado:**
```sql
-- Con relations: ['permissions']
SELECT roles.*, permissions.*
FROM roles
LEFT JOIN role_permissions ON roles.id = role_permissions.role_id
LEFT JOIN permissions ON role_permissions.permission_id = permissions.id;
```

### Eager Loading vs Lazy Loading

#### Eager Loading (Automático)

Definido en la entidad - siempre carga la relación:

```typescript
@Entity()
export class Role {
  @ManyToMany(() => Permission, { eager: true })
  permissions!: Permission[];
}

// Automáticamente carga permissions
const role = await this.roleRepository.findOne({ where: { id: 1 } });
console.log(role.permissions); // ✅ Ya están cargados
```

#### Lazy Loading (Manual)

Sin `eager: true`, debes especificar `relations`:

```typescript
@Entity()
export class User {
  @ManyToMany(() => Role)  // NO eager
  roles!: Role[];
}

// Sin relations
const user = await this.userRepository.findOne({ where: { id: 1 } });
console.log(user.roles); // ❌ undefined

// Con relations
const user = await this.userRepository.findOne({
  where: { id: 1 },
  relations: ['roles']
});
console.log(user.roles); // ✅ Cargados
```

### Tipos de Relaciones

#### One-to-Many / Many-to-One

```typescript
// User tiene muchos Posts
@Entity()
export class User {
  @OneToMany(() => Post, post => post.author)
  posts!: Post[];
}

// Post pertenece a un User
@Entity()
export class Post {
  @ManyToOne(() => User, user => user.posts)
  author!: User;
}

// Uso
const user = await this.userRepository.findOne({
  where: { id: 1 },
  relations: ['posts']
});
```

#### Many-to-Many

```typescript
// Ubicación: src/users/entities/user.entity.ts
@Entity()
export class User {
  @ManyToMany(() => Role, role => role.users, { eager: true })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' }
  })
  roles!: Role[];
}

@Entity()
export class Role {
  @ManyToMany(() => User, user => user.roles)
  users!: User[];
}

// Asignar relación
const user = await this.userRepository.findOne({ where: { id: 1 } });
const role = await this.roleRepository.findOne({ where: { slug: 'admin' } });
user.roles = [role];
await this.userRepository.save(user);
```

### Modificar Relaciones Many-to-Many

#### Agregar Permisos a un Rol

```typescript
// Ubicación: src/roles/roles.service.ts:124-136
async assignPermissions(roleId: number, permissionIds: number[]) {
  const role = await this.findOne(roleId);

  const permissions = await this.permissionRepository.findBy({
    id: In(permissionIds)
  });

  role.permissions = permissions;  // Reemplaza todos los permisos
  return await this.roleRepository.save(role);
}
```

#### Remover Permisos de un Rol

```typescript
// Ubicación: src/roles/roles.service.ts:139-147
async removePermissions(roleId: number, permissionIds: number[]) {
  const role = await this.findOne(roleId);

  role.permissions = role.permissions.filter(
    permission => !permissionIds.includes(permission.id)
  );

  return await this.roleRepository.save(role);
}
```

#### Agregar sin Reemplazar

```typescript
async addPermissions(roleId: number, permissionIds: number[]) {
  const role = await this.findOne(roleId);

  const newPermissions = await this.permissionRepository.findBy({
    id: In(permissionIds)
  });

  // Agregar sin reemplazar los existentes
  role.permissions = [...role.permissions, ...newPermissions];
  return await this.roleRepository.save(role);
}
```

---

## Ejemplos Prácticos del Proyecto

### Ejemplo 1: Registro de Usuario con Rol por Defecto

```typescript
// Ubicación: src/auth/auth.service.ts:19-47
async register(email: string, password: string, name?: string) {
  // 1. Verificar si el usuario ya existe
  const existingUser = await this.userRepository.findOne({
    where: { email }
  });

  if (existingUser) {
    throw new ConflictException('El email ya está registrado');
  }

  // 2. Buscar el rol por defecto
  const defaultRole = await this.roleRepository.findOne({
    where: { slug: 'user' }
  });

  if (!defaultRole) {
    throw new Error('Rol por defecto no encontrado');
  }

  // 3. Crear instancia del usuario
  const user = this.userRepository.create({
    email,
    password,  // Se hashea automáticamente por @BeforeInsert
    ...(name && { name }),
    roles: [defaultRole],
  });

  // 4. Guardar en la base de datos
  const savedUser = await this.userRepository.save(user);

  // 5. Retornar sin la contraseña
  const { password: _, ...userWithoutPassword } = savedUser;
  return {
    user: userWithoutPassword,
    access_token: this.generateToken(savedUser),
  };
}
```

**¿Qué hace?**
1. Busca si el email ya existe (`findOne`)
2. Obtiene el rol por defecto (`findOne`)
3. Crea la instancia sin guardar (`create`)
4. Guarda en la BD (`save`) - el hook hashea la contraseña
5. Retorna el usuario y genera el JWT

### Ejemplo 2: Crear Post

```typescript
// Ubicación: src/posts/posts.service.ts:15-18
async create(createPostDto: CreatePostDto): Promise<Post> {
  const post = this.postRepository.create(createPostDto);
  return await this.postRepository.save(post);
}
```

**¿Qué hace?**
1. Crea instancia del post con los datos del DTO
2. Guarda en la base de datos
3. Retorna el post con ID generado

**Flujo SQL:**
```sql
INSERT INTO posts (title, content, is_active, created_at)
VALUES ('Título', 'Contenido', true, NOW())
RETURNING *;
```

### Ejemplo 3: Actualizar Post

```typescript
// Ubicación: src/posts/posts.service.ts:32-36
async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
  const post = await this.findOne(id);  // Busca y lanza error si no existe
  Object.assign(post, updatePostDto);   // Aplica los cambios
  return await this.postRepository.save(post);
}
```

**¿Qué hace?**
1. Busca el post (lanza `NotFoundException` si no existe)
2. Aplica los cambios del DTO al objeto post
3. Guarda los cambios en la BD
4. Retorna el post actualizado

### Ejemplo 4: Toggle de Estado

```typescript
// Ubicación: src/posts/posts.service.ts:47-51
async toggleStatus(id: number): Promise<Post> {
  const post = await this.findOne(id);
  post.isActive = !post.isActive;  // Invierte el estado
  return await this.postRepository.save(post);
}
```

**¿Qué hace?**
1. Busca el post
2. Invierte el valor de `isActive`
3. Guarda el cambio

### Ejemplo 5: Crear Rol con Permisos

```typescript
// Ubicación: src/roles/roles.service.ts:16-39
async create(name: string, slug: string, description?: string, permissionIds?: number[]) {
  // 1. Verificar duplicados
  const existingRole = await this.roleRepository.findOne({
    where: [{ name }, { slug }]  // OR condition
  });

  if (existingRole) {
    throw new ConflictException('Ya existe un rol con ese nombre o slug');
  }

  // 2. Crear instancia del rol
  const role = this.roleRepository.create({
    name,
    slug,
    ...(description && { description }),
  }) as Role;

  // 3. Si hay permisos, buscarlos y asignarlos
  if (permissionIds && permissionIds.length > 0) {
    const permissions = await this.permissionRepository.findBy({
      id: In(permissionIds)
    });
    role.permissions = permissions;
  }

  // 4. Guardar rol (TypeORM maneja la tabla intermedia automáticamente)
  return await this.roleRepository.save(role);
}
```

**¿Qué hace?**
1. Busca si ya existe rol con ese nombre O slug
2. Crea la instancia del rol
3. Busca los permisos por sus IDs usando `In()`
4. Asigna los permisos al rol
5. Guarda - TypeORM inserta en `roles` Y en `role_permissions`

**Flujo SQL:**
```sql
-- Insertar el rol
INSERT INTO roles (name, slug, description, is_system)
VALUES ('Editor', 'editor', 'Rol de editor', false);

-- Insertar relaciones en tabla intermedia
INSERT INTO role_permissions (role_id, permission_id)
VALUES (5, 1), (5, 2), (5, 3);
```

### Ejemplo 6: Obtener Roles con Permisos

```typescript
// Ubicación: src/roles/roles.service.ts:41-45
async findAll() {
  return await this.roleRepository.find({
    relations: ['permissions']
  });
}
```

**¿Qué hace?**
- Obtiene todos los roles con sus permisos en una sola consulta (JOIN)

**SQL Generado:**
```sql
SELECT
  roles.*,
  permissions.id, permissions.name, permissions.slug
FROM roles
LEFT JOIN role_permissions ON roles.id = role_permissions.role_id
LEFT JOIN permissions ON role_permissions.permission_id = permissions.id;
```

---

## Patrones y Mejores Prácticas

### 1. Siempre Manejar el Caso `null`

```typescript
// ❌ MAL - No verifica null
async findPost(id: number) {
  const post = await this.postRepository.findOne({ where: { id } });
  return post.title;  // Error si post es null
}

// ✅ BIEN - Verifica y lanza excepción
async findPost(id: number) {
  const post = await this.postRepository.findOne({ where: { id } });
  if (!post) {
    throw new NotFoundException(`Post con ID ${id} no encontrado`);
  }
  return post;
}
```

### 2. Reutilizar Métodos de Búsqueda

```typescript
// Ubicación: src/posts/posts.service.ts:24-30
async findOne(id: number): Promise<Post> {
  const post = await this.postRepository.findOne({ where: { id } });
  if (!post) {
    throw new NotFoundException(`Post with ID ${id} not found`);
  }
  return post;
}

// Reutilizar en otros métodos
async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
  const post = await this.findOne(id);  // Reutiliza la lógica
  Object.assign(post, updatePostDto);
  return await this.postRepository.save(post);
}

async remove(id: number): Promise<void> {
  const post = await this.findOne(id);  // Reutiliza la lógica
  await this.postRepository.remove(post);
}
```

**Ventajas:**
- ✅ DRY (Don't Repeat Yourself)
- ✅ Manejo consistente de errores
- ✅ Fácil de mantener

### 3. Usar Transacciones para Operaciones Múltiples

Para operaciones que deben ser atómicas (todo o nada):

```typescript
import { DataSource } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async createUserWithProfile(userData: CreateUserDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Crear usuario
      const user = queryRunner.manager.create(User, userData);
      await queryRunner.manager.save(user);

      // Crear perfil
      const profile = queryRunner.manager.create(Profile, {
        userId: user.id,
        ...userData.profile
      });
      await queryRunner.manager.save(profile);

      // Commit si todo salió bien
      await queryRunner.commitTransaction();
      return user;
    } catch (error) {
      // Rollback si algo falla
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
```

### 4. Validar Antes de Guardar

```typescript
// Ubicación: src/roles/roles.service.ts:73-78
async update(id: number, name?: string, slug?: string, description?: string) {
  const role = await this.findOne(id);

  // Validar regla de negocio
  if (role.isSystem) {
    throw new ConflictException('No se pueden modificar roles del sistema');
  }

  // Validar unicidad solo si cambia
  if (name && name !== role.name) {
    const existingRole = await this.roleRepository.findOne({ where: { name } });
    if (existingRole) {
      throw new ConflictException('Ya existe un rol con ese nombre');
    }
    role.name = name;
  }

  return await this.roleRepository.save(role);
}
```

### 5. Proyecciones para Optimizar Consultas

Cargar solo los campos necesarios:

```typescript
// Cargar solo ciertos campos
const posts = await this.postRepository.find({
  select: ['id', 'title', 'createdAt'],
  where: { isActive: true }
});

// Más eficiente que cargar todo el objeto
```

### 6. Soft Delete en Lugar de Eliminar

Para mantener histórico de datos:

```typescript
@Entity()
export class Post {
  @DeleteDateColumn()
  deletedAt?: Date;
}

// Soft delete
await this.postRepository.softDelete({ id: 1 });

// Recuperar
await this.postRepository.restore({ id: 1 });

// Buscar solo no eliminados (automático)
const posts = await this.postRepository.find();

// Buscar incluyendo eliminados
const posts = await this.postRepository.find({ withDeleted: true });
```

### 7. Índices para Mejorar Performance

```typescript
@Entity()
@Index(['email'])  // Índice simple
@Index(['category', 'isActive'])  // Índice compuesto
export class Post {
  @Column({ unique: true })
  @Index()  // Índice único
  email!: string;
}
```

---

## Comparación con SQL Directo

### Ventajas de Repositories

#### 1. Seguridad contra SQL Injection

```typescript
// ❌ SQL Directo - VULNERABLE a SQL injection
const userInput = "'; DROP TABLE users; --";
await db.query(`SELECT * FROM users WHERE email = '${userInput}'`);

// ✅ Repository - SEGURO automáticamente
await this.userRepository.findOne({ where: { email: userInput } });
```

#### 2. Tipado Fuerte

```typescript
// ❌ SQL Directo - Sin tipado
const result = await db.query('SELECT * FROM posts WHERE id = 1');
console.log(result.rows[0].title);  // ¿Existe title?

// ✅ Repository - Con tipado
const post: Post = await this.postRepository.findOne({ where: { id: 1 } });
console.log(post.title);  // ✅ TypeScript verifica que exista
```

#### 3. Manejo de Relaciones

```typescript
// ❌ SQL Directo - Múltiples consultas manuales
const user = await db.query('SELECT * FROM users WHERE id = 1');
const roles = await db.query('SELECT * FROM user_roles WHERE user_id = 1');
const roleDetails = await db.query('SELECT * FROM roles WHERE id IN (...roleIds)');

// ✅ Repository - Una sola llamada
const user = await this.userRepository.findOne({
  where: { id: 1 },
  relations: ['roles', 'roles.permissions']
});
```

#### 4. Portabilidad entre Bases de Datos

```typescript
// ❌ SQL Directo - Específico de PostgreSQL
await db.query('SELECT * FROM posts WHERE title ILIKE $1', ['%typeorm%']);

// ✅ Repository - Funciona en cualquier DB
import { ILike } from 'typeorm';
await this.postRepository.find({ where: { title: ILike('%typeorm%') } });
// TypeORM adapta la sintaxis según la base de datos
```

### Cuándo Usar SQL Directo

A veces SQL directo es más apropiado:

#### Consultas Complejas con Múltiples JOINs

```typescript
// Query Builder de TypeORM
const posts = await this.postRepository
  .createQueryBuilder('post')
  .leftJoinAndSelect('post.author', 'author')
  .leftJoinAndSelect('author.roles', 'roles')
  .where('roles.slug = :slug', { slug: 'admin' })
  .andWhere('post.createdAt > :date', { date: new Date('2025-01-01') })
  .orderBy('post.createdAt', 'DESC')
  .take(10)
  .getMany();
```

#### Agregaciones Complejas

```typescript
const stats = await this.postRepository
  .createQueryBuilder('post')
  .select('COUNT(*)', 'total')
  .addSelect('AVG(post.views)', 'avgViews')
  .addSelect('post.category', 'category')
  .where('post.isActive = :active', { active: true })
  .groupBy('post.category')
  .getRawMany();
```

---

## Query Builder Avanzado

Para consultas complejas que los métodos básicos no cubren.

### Básico

```typescript
const posts = await this.postRepository
  .createQueryBuilder('post')
  .where('post.isActive = :active', { active: true })
  .getMany();
```

### Con JOINs

```typescript
const users = await this.userRepository
  .createQueryBuilder('user')
  .leftJoinAndSelect('user.roles', 'role')
  .leftJoinAndSelect('role.permissions', 'permission')
  .where('user.email = :email', { email: 'admin@ejemplo.com' })
  .getOne();
```

### Subconsultas

```typescript
const popularPosts = await this.postRepository
  .createQueryBuilder('post')
  .where(qb => {
    const subQuery = qb.subQuery()
      .select('AVG(views)')
      .from(Post, 'p')
      .getQuery();
    return 'post.views > ' + subQuery;
  })
  .getMany();
```

### Paginación

```typescript
const [posts, total] = await this.postRepository
  .createQueryBuilder('post')
  .where('post.isActive = :active', { active: true })
  .orderBy('post.createdAt', 'DESC')
  .skip(0)   // Offset
  .take(10)  // Limit
  .getManyAndCount();
```

### INSERT con Query Builder

```typescript
await this.postRepository
  .createQueryBuilder()
  .insert()
  .into(Post)
  .values([
    { title: 'Post 1', content: 'Contenido 1' },
    { title: 'Post 2', content: 'Contenido 2' }
  ])
  .execute();
```

### UPDATE con Query Builder

```typescript
await this.postRepository
  .createQueryBuilder()
  .update(Post)
  .set({ isActive: true })
  .where('id = :id', { id: 1 })
  .execute();
```

### DELETE con Query Builder

```typescript
await this.postRepository
  .createQueryBuilder()
  .delete()
  .from(Post)
  .where('isActive = :active', { active: false })
  .execute();
```

---

## Troubleshooting

### Problema 1: "Cannot read property 'id' of null"

**Causa:** No verificaste si `findOne()` retornó `null`

**Solución:**
```typescript
// ❌ MAL
const post = await this.postRepository.findOne({ where: { id } });
return post.title;  // Error si post es null

// ✅ BIEN
const post = await this.postRepository.findOne({ where: { id } });
if (!post) {
  throw new NotFoundException('Post no encontrado');
}
return post.title;
```

### Problema 2: Las relaciones no se cargan

**Causa:** Olvidaste especificar `relations` o configurar `eager: true`

**Solución:**
```typescript
// ❌ MAL
const user = await this.userRepository.findOne({ where: { id: 1 } });
console.log(user.roles);  // undefined

// ✅ BIEN
const user = await this.userRepository.findOne({
  where: { id: 1 },
  relations: ['roles']
});
console.log(user.roles);  // ✅ Cargados
```

### Problema 3: "QueryFailedError: duplicate key value"

**Causa:** Intentas insertar un valor que viola una restricción UNIQUE

**Solución:**
```typescript
// Verificar antes de guardar
const existing = await this.userRepository.findOne({ where: { email } });
if (existing) {
  throw new ConflictException('El email ya está registrado');
}

const user = this.userRepository.create({ email, password });
await this.userRepository.save(user);
```

### Problema 4: Los hooks (@BeforeInsert, @BeforeUpdate) no se ejecutan

**Causa:** Usaste `update()` o `delete()` en lugar de `save()` o `remove()`

**Solución:**
```typescript
// ❌ Los hooks NO se ejecutan
await this.userRepository.update({ id: 1 }, { password: 'newpass' });

// ✅ Los hooks SÍ se ejecutan
const user = await this.userRepository.findOne({ where: { id: 1 } });
user.password = 'newpass';  // @BeforeUpdate hasheará la contraseña
await this.userRepository.save(user);
```

### Problema 5: Performance lenta en consultas grandes

**Causa:** Cargas demasiados datos o relaciones innecesarias

**Soluciones:**
```typescript
// 1. Usa paginación
const [posts, total] = await this.postRepository.findAndCount({
  take: 10,
  skip: 0
});

// 2. Proyecta solo campos necesarios
const posts = await this.postRepository.find({
  select: ['id', 'title']
});

// 3. Evita eager loading innecesario
// Quita { eager: true } de relaciones que no siempre necesitas
```

### Problema 6: "Cannot query across many-to-many"

**Causa:** Intentas hacer una consulta compleja en una relación many-to-many

**Solución:** Usa Query Builder en lugar de métodos simples
```typescript
// ❌ No funciona bien
const users = await this.userRepository.find({
  where: { roles: { slug: 'admin' } }
});

// ✅ Funciona
const users = await this.userRepository
  .createQueryBuilder('user')
  .leftJoinAndSelect('user.roles', 'role')
  .where('role.slug = :slug', { slug: 'admin' })
  .getMany();
```

---

## Resumen

### Conceptos Clave

1. **Repository** = Interfaz para interactuar con una entidad (tabla)
2. **Inyección**: `@InjectRepository(Entity)` en el constructor
3. **Métodos básicos**: `find`, `findOne`, `save`, `remove`, `delete`, `update`
4. **Operadores**: `In`, `Like`, `Between`, `MoreThan`, etc.
5. **Relaciones**: Usar `relations` o `eager: true` para cargar
6. **Query Builder**: Para consultas complejas

### Flujo Típico

```typescript
// 1. Crear
const entity = this.repository.create(data);
await this.repository.save(entity);

// 2. Leer
const entity = await this.repository.findOne({ where: { id } });

// 3. Actualizar
entity.property = newValue;
await this.repository.save(entity);

// 4. Eliminar
await this.repository.remove(entity);
```

### Recursos

- **TypeORM Docs**: https://typeorm.io/
- **NestJS TypeORM**: https://docs.nestjs.com/techniques/database
- **Archivos del proyecto**:
  - `src/posts/posts.service.ts` - Ejemplos básicos
  - `src/auth/auth.service.ts` - Autenticación y relaciones
  - `src/roles/roles.service.ts` - Relaciones many-to-many avanzadas

---

**¡Los Repositories son la base de toda la interacción con la base de datos en este proyecto!** 🚀

Dominar su uso te permitirá crear aplicaciones robustas, seguras y fáciles de mantener.
