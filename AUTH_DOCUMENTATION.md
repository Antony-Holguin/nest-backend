# Documentación de Autenticación JWT

## Descripción General

Se ha implementado un sistema completo de autenticación JWT con las siguientes características:

- Registro de usuarios con validación
- Login con generación de tokens JWT
- Protección de rutas mediante guards
- Hash seguro de contraseñas con bcrypt
- Validación de tokens automática

## Estructura del Proyecto

```
src/
├── auth/
│   ├── dto/
│   │   ├── register.dto.ts
│   │   └── login.dto.ts
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   ├── strategies/
│   │   └── jwt.strategy.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── users/
│   └── entities/
│       └── user.entity.ts
└── migrations/
    └── 1762910163577-CreateUsersTable.ts
```

## Endpoints de la API

### 1. Registro de Usuario

**POST** `/auth/register`

Crea un nuevo usuario en el sistema.

**Request Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123",
  "name": "Nombre del Usuario" // opcional
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "usuario@ejemplo.com",
    "name": "Nombre del Usuario",
    "createdAt": "2025-11-11T20:00:00.000Z",
    "updatedAt": "2025-11-11T20:00:00.000Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Login

**POST** `/auth/login`

Autentica un usuario existente.

**Request Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "usuario@ejemplo.com",
    "name": "Nombre del Usuario",
    "createdAt": "2025-11-11T20:00:00.000Z",
    "updatedAt": "2025-11-11T20:00:00.000Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Obtener Perfil (Ruta Protegida)

**GET** `/auth/profile`

Obtiene la información del usuario autenticado.

**Headers:**
```
Authorization: Bearer <token_jwt>
```

**Response:**
```json
{
  "message": "Perfil de usuario",
  "user": {
    "id": 1,
    "email": "usuario@ejemplo.com",
    "name": "Nombre del Usuario",
    "createdAt": "2025-11-11T20:00:00.000Z",
    "updatedAt": "2025-11-11T20:00:00.000Z"
  }
}
```

## Validaciones

### Registro
- **email**: Debe ser un email válido y único
- **password**: Mínimo 6 caracteres
- **name**: Opcional, tipo string

### Login
- **email**: Requerido, debe ser válido
- **password**: Requerido

## Configuración de Variables de Entorno

El archivo `.env` debe contener:

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=tu_contraseña
DATABASE_NAME=nestjs_auth_db

# JWT
JWT_SECRET=tu-clave-secreta-super-segura-cambia-esto-en-produccion
JWT_EXPIRES_IN=24h
```

**IMPORTANTE**: Cambia `JWT_SECRET` a un valor seguro y aleatorio en producción.

## Proteger Rutas

Para proteger cualquier ruta en tu aplicación, usa el `JwtAuthGuard`:

```typescript
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

@Controller('posts')
export class PostsController {

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req) {
    // req.user contiene la información del usuario autenticado
    console.log(req.user);
    // ...
  }
}
```

## Obtener Usuario Autenticado

En cualquier método protegido, puedes acceder al usuario autenticado:

```typescript
import { Request } from '@nestjs/common';

@UseGuards(JwtAuthGuard)
@Get('mi-ruta')
myMethod(@Request() req) {
  const user = req.user; // Información del usuario
  // user.id, user.email, etc.
}
```

## Ejemplos con cURL

### Registrar Usuario
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Acceder a Ruta Protegida
```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer TU_TOKEN_JWT_AQUI"
```

## Seguridad

- Las contraseñas se hashean automáticamente con bcrypt antes de guardarse
- Los tokens JWT expiran después de 24 horas (configurable)
- Las contraseñas nunca se retornan en las respuestas de la API
- El email es único por usuario

## Próximos Pasos Recomendados

1. Implementar refresh tokens para renovar el acceso
2. Agregar verificación de email
3. Implementar recuperación de contraseña
4. Agregar rate limiting para prevenir ataques de fuerza bruta
5. Implementar roles y permisos
6. Agregar autenticación de dos factores (2FA)
