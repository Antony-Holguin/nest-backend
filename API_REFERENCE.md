# 🚀 Guía Completa: Creación de APIs REST con NestJS + TypeORM + PostgreSQL

Esta guía documenta el proceso completo para crear una API REST robusta con NestJS, TypeORM y PostgreSQL, incluyendo configuración de migraciones, CRUD completo y mejores prácticas.

## 📋 Tabla de Contenidos

1. [Configuración Inicial](#configuración-inicial)
2. [Configuración de Base de Datos](#configuración-de-base-de-datos)
3. [Configuración de Migraciones](#configuración-de-migraciones)
4. [Creación de Entidades](#creación-de-entidades)
5. [Implementación de DTOs](#implementación-de-dtos)
6. [Servicios con Repository Pattern](#servicios-con-repository-pattern)
7. [Controladores REST](#controladores-rest)
8. [Validaciones y Middleware](#validaciones-y-middleware)
9. [Comandos Útiles](#comandos-útiles)
10. [Testing de la API](#testing-de-la-api)

---

## 🛠️ Configuración Inicial

### Dependencias Necesarias

```bash
# Dependencias principales
npm install @nestjs/typeorm @nestjs/config typeorm pg dotenv

# Dependencias para validaciones
npm install class-validator class-transformer @nestjs/mapped-types

# Dependencias de desarrollo
npm install @types/pg --save-dev
```

### Estructura de Proyecto Recomendada

```
src/
├── entities/           # Entidades de base de datos
├── migrations/         # Archivos de migración
├── modules/
│   └── posts/
│       ├── DTOs/
│       │   ├── create-post.dto.ts
│       │   ├── update-post.dto.ts
│       │   └── post-response.dto.ts
│       ├── entities/
│       │   └── post.entity.ts
│       ├── posts.controller.ts
│       ├── posts.service.ts
│       └── posts.module.ts
├── data-source.ts      # Configuración de TypeORM
├── app.module.ts
└── main.ts
```

---

## 🗄️ Configuración de Base de Datos

### 1. Configuración en `app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    PostsModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'tu_password',
      database: 'tu_database',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false, // ⚠️ IMPORTANTE: false en producción
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

### 2. Archivo `data-source.ts` para Migraciones

```typescript
import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'tu_password',
  database: 'tu_database',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: true,
});
```

---

## 🔄 Configuración de Migraciones

### Scripts en `package.json`

```json
{
  "scripts": {
    "typeorm": "typeorm-ts-node-commonjs",
    "migration:generate": "npm run typeorm -- migration:generate -d src/data-source.ts",
    "migration:create": "npm run typeorm -- migration:create",
    "migration:run": "npm run typeorm -- migration:run -d src/data-source.ts",
    "migration:revert": "npm run typeorm -- migration:revert -d src/data-source.ts"
  }
}
```

### Comandos de Migración

```bash
# Crear migración vacía
npm run migration:create -- src/migrations/NombreMigration

# Generar migración basada en cambios de entidades
npm run migration:generate -- src/migrations/NombreMigration

# Ejecutar migraciones pendientes
npm run migration:run

# Revertir última migración
npm run migration:revert
```

### ⚠️ Control Total con Migraciones

**NUNCA uses `synchronize: true` en producción**. Para control total:

1. Configura `synchronize: false` en ambos lugares
2. Crea migración inicial para estado actual
3. Registra manualmente en tabla `migrations` si es necesario

```sql
-- Si necesitas marcar migración como ejecutada
INSERT INTO migrations (timestamp, name) VALUES (1234567890123, 'InitialMigration1234567890123');
```

---

## 📊 Creación de Entidades

### Entidad Completa con TypeORM

```typescript
// src/posts/entities/post.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('posts')
export class Post {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 255 })
    title!: string;

    @Column({ type: 'varchar', length: 255 })
    description!: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt!: Date;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @Column({ type: 'varchar', length: 100, nullable: true })
    author?: string;
}
```

### Mejores Prácticas para Entidades

- ✅ **Usa decorador `@Entity()` con nombre de tabla**
- ✅ **Define tipos específicos de PostgreSQL**
- ✅ **Usa `!` para propiedades requeridas**
- ✅ **Usa `?` para propiedades opcionales**
- ✅ **Configura defaults apropiados**
- ✅ **Especifica longitudes máximas**

---

## 📝 Implementación de DTOs

### 1. DTO de Creación con Validaciones

```typescript
// src/posts/DTOs/create-post.dto.ts
import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreatePostDto {
    @IsString()
    @MaxLength(255)
    title!: string;

    @IsString()
    @MaxLength(255)
    description!: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    author?: string;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
```

### 2. DTO de Actualización

```typescript
// src/posts/DTOs/update-post.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreatePostDto } from './create-post.dto';

export class UpdatePostDto extends PartialType(CreatePostDto) {}
```

### 3. DTO de Respuesta

```typescript
// src/posts/DTOs/post-response.dto.ts
export class PostResponseDto {
    id!: number;
    title!: string;
    description!: string;
    author?: string;
    isActive!: boolean;
    createdAt!: Date;
}
```

### Validaciones Comunes

```typescript
// Importaciones necesarias
import { 
    IsString, 
    IsNumber, 
    IsEmail, 
    IsOptional, 
    IsBoolean, 
    MaxLength, 
    MinLength,
    IsDate,
    IsEnum,
    IsArray,
    ValidateNested
} from 'class-validator';

// Ejemplos de validaciones
@IsEmail()
email!: string;

@IsNumber()
@IsOptional()
age?: number;

@IsEnum(['active', 'inactive'])
status!: string;

@IsArray()
@IsString({ each: true })
tags!: string[];
```

---

## 🔧 Servicios con Repository Pattern

### Servicio Completo con TypeORM Repository

```typescript
// src/posts/posts.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePostDto } from './DTOs/create-post.dto';
import { UpdatePostDto } from './DTOs/update-post.dto';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(Post)
        private postRepository: Repository<Post>,
    ) {}

    // Crear nuevo registro
    async create(createPostDto: CreatePostDto): Promise<Post> {
        const post = this.postRepository.create(createPostDto);
        return await this.postRepository.save(post);
    }

    // Obtener todos los registros
    async findAll(): Promise<Post[]> {
        return await this.postRepository.find();
    }

    // Obtener por ID con manejo de errores
    async findOne(id: number): Promise<Post> {
        const post = await this.postRepository.findOne({ where: { id } });
        if (!post) {
            throw new NotFoundException(`Post with ID ${id} not found`);
        }
        return post;
    }

    // Actualizar registro
    async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
        const post = await this.findOne(id);
        Object.assign(post, updatePostDto);
        return await this.postRepository.save(post);
    }

    // Eliminar registro
    async remove(id: number): Promise<void> {
        const post = await this.findOne(id);
        await this.postRepository.remove(post);
    }

    // Consultas específicas del dominio
    async findActive(): Promise<Post[]> {
        return await this.postRepository.find({ where: { isActive: true } });
    }

    // Operaciones específicas del negocio
    async toggleStatus(id: number): Promise<Post> {
        const post = await this.findOne(id);
        post.isActive = !post.isActive;
        return await this.postRepository.save(post);
    }
}
```

### Métodos de Repository TypeORM Más Usados

```typescript
// Crear entidad (no la guarda aún)
const entity = repository.create(data);

// Guardar en base de datos
const saved = await repository.save(entity);

// Buscar todos
const all = await repository.find();

// Buscar con condiciones
const filtered = await repository.find({ 
    where: { isActive: true },
    order: { createdAt: 'DESC' },
    take: 10,
    skip: 0
});

// Buscar uno
const one = await repository.findOne({ where: { id } });

// Buscar o lanzar error
const oneOrFail = await repository.findOneOrFail({ where: { id } });

// Contar registros
const count = await repository.count({ where: { isActive: true } });

// Actualizar
await repository.update(id, updateData);

// Eliminar
await repository.delete(id);

// Query builder para consultas complejas
const posts = await repository
    .createQueryBuilder('post')
    .where('post.isActive = :isActive', { isActive: true })
    .andWhere('post.title LIKE :title', { title: `%${searchTerm}%` })
    .orderBy('post.createdAt', 'DESC')
    .getMany();
```

---

## 🎛️ Controladores REST

### Controlador Completo con Todos los Endpoints

```typescript
// src/posts/posts.controller.ts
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
    Query
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './DTOs/create-post.dto';
import { UpdatePostDto } from './DTOs/update-post.dto';
import { PostResponseDto } from './DTOs/post-response.dto';

@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    // POST /posts - Crear
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createPostDto: CreatePostDto): Promise<PostResponseDto> {
        return await this.postsService.create(createPostDto);
    }

    // GET /posts - Obtener todos
    @Get()
    async findAll(): Promise<PostResponseDto[]> {
        return await this.postsService.findAll();
    }

    // GET /posts/active - Endpoint específico (antes de /:id)
    @Get('/active')
    async findActive(): Promise<PostResponseDto[]> {
        return await this.postsService.findActive();
    }

    // GET /posts/:id - Obtener por ID
    @Get('/:id')
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.findOne(id);
    }

    // PUT /posts/:id - Actualizar completo
    @Put('/:id')
    async update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() updatePostDto: UpdatePostDto
    ): Promise<PostResponseDto> {
        return await this.postsService.update(id, updatePostDto);
    }

    // PATCH /posts/:id/toggle - Operación específica
    @Patch('/:id/toggle')
    async toggleStatus(@Param('id', ParseIntPipe) id: number): Promise<PostResponseDto> {
        return await this.postsService.toggleStatus(id);
    }

    // DELETE /posts/:id - Eliminar
    @Delete('/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return await this.postsService.remove(id);
    }
}
```

### Decoradores Útiles para Controladores

```typescript
// Parámetros de ruta
@Param('id', ParseIntPipe) id: number
@Param('slug') slug: string

// Query parameters
@Query('page', ParseIntPipe) page: number = 1
@Query('limit', ParseIntPipe) limit: number = 10
@Query('search') search?: string

// Headers
@Headers('authorization') auth: string

// Códigos de estado HTTP
@HttpCode(HttpStatus.CREATED)     // 201
@HttpCode(HttpStatus.NO_CONTENT)  // 204
@HttpCode(HttpStatus.ACCEPTED)    // 202

// Pipes de validación
ParseIntPipe      // Convierte string a number
ParseBoolPipe     // Convierte string a boolean
ParseUUIDPipe     // Valida formato UUID
ParseEnumPipe     // Valida enum
```

---

## ✅ Validaciones y Middleware

### Configuración Global de Validaciones

```typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configuración global de validaciones
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,           // Remueve propiedades no definidas en DTO
    forbidNonWhitelisted: true, // Lanza error si hay propiedades extras
    transform: true,           // Transforma automáticamente tipos
    disableErrorMessages: false, // Habilita mensajes de error detallados
  }));

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

### Configuración del Módulo

```typescript
// src/posts/posts.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { Post } from './entities/post.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Post])], // Registra la entidad
  controllers: [PostsController],
  providers: [PostsService],
  exports: [PostsService], // Exporta si otros módulos lo necesitan
})
export class PostsModule {}
```

---

## 📋 Comandos Útiles

### Desarrollo

```bash
# Iniciar en modo desarrollo
npm run start:dev

# Compilar proyecto
npm run build

# Linting
npm run lint

# Ejecutar tests
npm run test
```

### Base de Datos y Migraciones

```bash
# Generar migración automática
npm run migration:generate -- src/migrations/AddNewField

# Crear migración vacía
npm run migration:create -- src/migrations/CustomMigration

# Ejecutar migraciones
npm run migration:run

# Revertir última migración
npm run migration:revert

# Ver estado de migraciones
npm run typeorm -- migration:show -d src/data-source.ts
```

### Instalación de Dependencias Adicionales

```bash
# Para autenticación JWT
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
npm install @types/passport-jwt --save-dev

# Para documentación con Swagger
npm install @nestjs/swagger

# Para configuración de variables de entorno
npm install @nestjs/config

# Para logging
npm install @nestjs/common

# Para testing
npm install @nestjs/testing --save-dev
```

---

## 🧪 Testing de la API

### Endpoints para Probar

```bash
# Variables
BASE_URL="http://localhost:3001"

# 1. Crear post
curl -X POST $BASE_URL/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi primer post",
    "description": "Descripción del post",
    "author": "Tony Stark"
  }'

# 2. Obtener todos los posts
curl $BASE_URL/posts

# 3. Obtener post específico
curl $BASE_URL/posts/1

# 4. Obtener solo posts activos
curl $BASE_URL/posts/active

# 5. Actualizar post
curl -X PUT $BASE_URL/posts/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Post actualizado",
    "description": "Nueva descripción"
  }'

# 6. Cambiar estado del post
curl -X PATCH $BASE_URL/posts/1/toggle

# 7. Eliminar post
curl -X DELETE $BASE_URL/posts/1
```

### Respuestas Esperadas

```json
// POST /posts (201 Created)
{
  "id": 1,
  "title": "Mi primer post",
  "description": "Descripción del post",
  "author": "Tony Stark",
  "isActive": true,
  "createdAt": "2025-11-11T04:39:58.394Z"
}

// GET /posts (200 OK)
[
  {
    "id": 1,
    "title": "Mi primer post",
    "description": "Descripción del post",
    "author": "Tony Stark",
    "isActive": true,
    "createdAt": "2025-11-11T04:39:58.394Z"
  }
]

// DELETE /posts/1 (204 No Content)
// Sin contenido en la respuesta
```

### Casos de Error

```json
// GET /posts/999 (404 Not Found)
{
  "statusCode": 404,
  "message": "Post with ID 999 not found",
  "error": "Not Found"
}

// POST /posts con datos inválidos (400 Bad Request)
{
  "statusCode": 400,
  "message": [
    "title must be shorter than or equal to 255 characters",
    "description should not be empty"
  ],
  "error": "Bad Request"
}
```

---

## 🏆 Mejores Prácticas

### 1. Estructura de Código
- ✅ **Un módulo por entidad/dominio**
- ✅ **DTOs separados para entrada y salida**
- ✅ **Servicios delgados, un método por operación**
- ✅ **Controladores que solo manejan HTTP**

### 2. Base de Datos
- ✅ **Siempre usa `synchronize: false` en producción**
- ✅ **Migraciones para todos los cambios de esquema**
- ✅ **Índices en columnas consultadas frecuentemente**
- ✅ **Validaciones tanto en DTOs como en base de datos**

### 3. APIs REST
- ✅ **Usa códigos de estado HTTP apropiados**
- ✅ **Manejo consistente de errores**
- ✅ **Validación de entrada en todos los endpoints**
- ✅ **Respuestas estructuradas y predecibles**

### 4. Seguridad
- ✅ **Valida y sanea todas las entradas**
- ✅ **Usa DTOs para controlar exposición de datos**
- ✅ **Implementa rate limiting**
- ✅ **Logging de operaciones importantes**

### 5. Performance
- ✅ **Usa paginación para listados grandes**
- ✅ **Implementa caché cuando sea apropiado**
- ✅ **Optimiza consultas de base de datos**
- ✅ **Usa conexión a BD con pool**

---

## 📚 Referencias

- [NestJS Official Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [Class Validator Documentation](https://github.com/typestack/class-validator)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)

---

**¡Con esta guía tienes todo lo necesario para crear APIs REST robustas y profesionales!** 🚀

Cada sección incluye ejemplos completos y funcionales que puedes adaptar a tus necesidades específicas.