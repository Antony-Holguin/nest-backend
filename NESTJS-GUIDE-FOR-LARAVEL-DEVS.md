# NestJS Guide para Desarrolladores Laravel

Esta guía te ayudará a entender las equivalencias entre Laravel y NestJS para crear módulos, controladores, servicios, migraciones y más.

## Comparación Laravel vs NestJS

| Laravel | NestJS | Descripción |
|---------|--------|-------------|
| `php artisan make:model` | `nest g resource` | Crear modelo/entidad completa |
| `php artisan make:controller` | `nest g controller` | Crear controlador |
| `php artisan make:migration` | TypeORM migrations | Crear migración |
| `php artisan make:middleware` | `nest g middleware` | Crear middleware |
| `php artisan make:request` | `nest g pipe` | Validación de requests |
| Eloquent ORM | TypeORM | ORM para base de datos |

## 1. Crear un Módulo Completo (Como Resource en Laravel)

### Comando NestJS:
```bash
nest g resource posts
```

Esto crea automáticamente:
- Module (`posts.module.ts`)
- Controller (`posts.controller.ts`)
- Service (`posts.service.ts`)
- Entity (`entities/post.entity.ts`)
- DTOs (`dto/create-post.dto.ts`, `dto/update-post.dto.ts`)

### Equivalente Laravel:
```bash
php artisan make:model Post -mcr
php artisan make:request StorePostRequest
php artisan make:request UpdatePostRequest
```

## 2. Estructura de Archivos

### Laravel:
```
app/
├── Http/Controllers/PostController.php
├── Models/Post.php
├── Http/Requests/StorePostRequest.php
└── Http/Requests/UpdatePostRequest.php
```

### NestJS:
```
src/posts/
├── posts.module.ts
├── posts.controller.ts
├── posts.service.ts
├── entities/post.entity.ts
└── dto/
    ├── create-post.dto.ts
    └── update-post.dto.ts
```

## 3. Crear Entidad (Equivalente a Model en Laravel)

### Laravel Model:
```php
<?php
class Post extends Model
{
    protected $fillable = ['title', 'content', 'user_id'];
    
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
```

### NestJS Entity:
```typescript
// src/posts/entities/post.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column('text')
  content!: string;

  @Column()
  userId!: number;

  @ManyToOne(() => User, user => user.posts)
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

## 4. Controlador (Controller)

### Laravel Controller:
```php
<?php
class PostController extends Controller
{
    public function index()
    {
        return Post::all();
    }
    
    public function store(StorePostRequest $request)
    {
        return Post::create($request->validated());
    }
    
    public function show(Post $post)
    {
        return $post;
    }
}
```

### NestJS Controller:
```typescript
// src/posts/posts.controller.ts
import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Post()
  create(@Body() createPostDto: CreatePostDto) {
    return this.postsService.create(createPostDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.update(+id, updatePostDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.postsService.remove(+id);
  }
}
```

## 5. Servicio (Equivalente a Service/Repository en Laravel)

### Laravel Service:
```php
<?php
class PostService
{
    public function getAllPosts()
    {
        return Post::with('user')->get();
    }
    
    public function createPost(array $data)
    {
        return Post::create($data);
    }
}
```

### NestJS Service:
```typescript
// src/posts/posts.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
  ) {}

  findAll(): Promise<Post[]> {
    return this.postRepository.find({
      relations: ['user'],
    });
  }

  create(createPostDto: CreatePostDto): Promise<Post> {
    const post = this.postRepository.create(createPostDto);
    return this.postRepository.save(post);
  }

  findOne(id: number): Promise<Post | null> {
    return this.postRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
    await this.postRepository.update(id, updatePostDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.postRepository.delete(id);
  }
}
```

## 6. DTOs (Equivalente a Form Requests en Laravel)

### Laravel Form Request:
```php
<?php
class StorePostRequest extends FormRequest
{
    public function rules()
    {
        return [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'user_id' => 'required|exists:users,id'
        ];
    }
}
```

### NestJS DTO:
```typescript
// src/posts/dto/create-post.dto.ts
import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsNumber()
  userId!: number;
}
```

## 7. Validación Global (Pipes)

### Configurar validación global:
```typescript
// src/main.ts
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  
  await app.listen(3000);
}
```

## 8. Migraciones con TypeORM

### Instalar TypeORM CLI:
```bash
npm install -g @nestjs/cli
npm install --save-dev ts-node
```

### Configurar package.json:
```json
{
  "scripts": {
    "migration:generate": "typeorm-ts-node-commonjs migration:generate -d src/database/data-source.ts",
    "migration:run": "typeorm-ts-node-commonjs migration:run -d src/database/data-source.ts",
    "migration:revert": "typeorm-ts-node-commonjs migration:revert -d src/database/data-source.ts"
  }
}
```

### Crear DataSource para migraciones:
```typescript
// src/database/data-source.ts
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService();

export default new DataSource({
  type: 'postgres',
  host: configService.get('DATABASE_HOST') || 'localhost',
  port: configService.get('DATABASE_PORT') || 5432,
  username: configService.get('DATABASE_USERNAME') || 'postgres',
  password: configService.get('DATABASE_PASSWORD') || 'password',
  database: configService.get('DATABASE_NAME') || 'nestjs_db',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
```

### Comandos de migración:
```bash
# Generar migración (como php artisan make:migration)
npm run migration:generate src/database/migrations/CreatePostsTable

# Ejecutar migraciones (como php artisan migrate)
npm run migration:run

# Revertir migración (como php artisan migrate:rollback)
npm run migration:revert
```

## 9. Relaciones entre Entidades

### Laravel (Eloquent):
```php
// User.php
public function posts()
{
    return $this->hasMany(Post::class);
}

// Post.php
public function user()
{
    return $this->belongsTo(User::class);
}
```

### NestJS (TypeORM):
```typescript
// user.entity.ts
import { OneToMany } from 'typeorm';
import { Post } from '../posts/entities/post.entity';

@Entity('users')
export class User {
  @OneToMany(() => Post, post => post.user)
  posts!: Post[];
}

// post.entity.ts
import { ManyToOne } from 'typeorm';
import { User } from '../users/entities/user.entity';

@Entity('posts')
export class Post {
  @ManyToOne(() => User, user => user.posts)
  user!: User;
}
```

## 10. Middleware (Guards, Interceptors)

### Crear middleware/guard:
```bash
nest g guard auth
nest g interceptor logging
nest g middleware cors
```

### Auth Guard (equivalente a middleware auth en Laravel):
```typescript
// src/auth/auth.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    return this.validateRequest(request);
  }

  private validateRequest(request: any): boolean {
    // Lógica de validación JWT
    return true;
  }
}
```

### Usar en controlador:
```typescript
@Controller('posts')
@UseGuards(AuthGuard)
export class PostsController {
  // métodos del controlador
}
```

## 11. Configuración de Variables de Entorno

### Crear config service:
```bash
nest g service config
```

### Configuración tipada:
```typescript
// src/config/configuration.ts
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
    username: process.env.DATABASE_USERNAME || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'password',
    name: process.env.DATABASE_NAME || 'nestjs_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
});
```

## 12. Comandos Útiles

```bash
# Crear componentes
nest g controller users       # Crear controlador
nest g service users         # Crear servicio
nest g module users          # Crear módulo
nest g resource users        # Crear módulo completo con CRUD

# Crear otros componentes
nest g guard auth            # Guard (middleware)
nest g interceptor logging   # Interceptor
nest g pipe validation      # Pipe (validación)
nest g decorator roles      # Decorator personalizado

# Desarrollo
npm run start:dev           # Como php artisan serve
npm run build              # Compilar proyecto
npm run test               # Ejecutar tests
```

## 13. Ejemplo Completo: Módulo Posts

### 1. Generar el recurso:
```bash
nest g resource posts
```

### 2. Configurar la entidad:
```typescript
// src/posts/entities/post.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column('text')
  content!: string;

  @Column()
  userId!: number;

  @ManyToOne(() => User, user => user.posts)
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

### 3. Configurar el módulo:
```typescript
// src/posts/posts.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { Post } from './entities/post.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Post])],
  controllers: [PostsController],
  providers: [PostsService],
  exports: [PostsService],
})
export class PostsModule {}
```

### 4. Registrar en AppModule:
```typescript
// src/app.module.ts
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    // otros imports...
    PostsModule,
  ],
  // ...
})
export class AppModule {}
```

## Diferencias Clave

1. **Decoradores vs Métodos mágicos**: NestJS usa decoradores TypeScript, Laravel usa métodos mágicos PHP
2. **Inyección de dependencias**: NestJS tiene DI nativo, Laravel usa Service Container
3. **Tipado**: NestJS tiene tipado estático con TypeScript, Laravel es dinámico
4. **ORM**: TypeORM vs Eloquent - sintaxis similar pero diferente configuración
5. **Estructura**: NestJS agrupa por módulos, Laravel por tipo de archivo

Esta guía te ayudará a migrar tu conocimiento de Laravel a NestJS de manera efectiva.