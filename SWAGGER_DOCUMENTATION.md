# Documentación de Swagger - API NestJS

## Índice
1. [Introducción](#introducción)
2. [Acceder a Swagger UI](#acceder-a-swagger-ui)
3. [Estructura de la Documentación](#estructura-de-la-documentación)
4. [Autenticación con JWT](#autenticación-con-jwt)
5. [Endpoints Disponibles](#endpoints-disponibles)
6. [Cómo Probar los Endpoints](#cómo-probar-los-endpoints)
7. [Ejemplos de Uso](#ejemplos-de-uso)
8. [Exportar Documentación](#exportar-documentación)
9. [Solución de Problemas](#solución-de-problemas)

---

## Introducción

Este proyecto utiliza **Swagger/OpenAPI 3.0** para documentar toda la API de forma interactiva. Swagger proporciona:

- 📚 Documentación completa de todos los endpoints
- 🧪 Interfaz para probar los endpoints directamente desde el navegador
- 🔐 Integración con autenticación JWT
- 📝 Esquemas de datos (DTOs) detallados
- ⚡ Respuestas de ejemplo para cada endpoint

## Acceder a Swagger UI

### 1. Iniciar el Servidor

```bash
# Modo desarrollo
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

### 2. Abrir Swagger UI

Una vez que el servidor esté corriendo, abre tu navegador y accede a:

```
http://localhost:3000/api
```

También puedes acceder al archivo JSON de OpenAPI en:

```
http://localhost:3000/api-json
```

## Estructura de la Documentación

La documentación está organizada en **4 secciones principales** (tags):

### 🔐 Auth
Endpoints de autenticación y gestión de usuarios:
- `POST /auth/register` - Registrar nuevo usuario
- `POST /auth/login` - Iniciar sesión
- `GET /auth/profile` - Obtener perfil del usuario autenticado

### 📝 Posts
Endpoints para gestión de publicaciones:
- `POST /posts` - Crear post (requiere permiso `create:posts`)
- `GET /posts` - Listar todos los posts (público)
- `GET /posts/active` - Listar posts activos (público)
- `GET /posts/:id` - Obtener post por ID (público)
- `PUT /posts/:id` - Actualizar post (requiere permiso `edit:posts`)
- `PATCH /posts/:id/toggle` - Cambiar estado activo/inactivo (requiere permiso `publish:posts`)
- `DELETE /posts/:id` - Eliminar post (requiere permiso `delete:posts`)

### 👥 Roles
Endpoints para gestión de roles:
- `POST /roles` - Crear nuevo rol (requiere rol `admin`)
- `GET /roles` - Listar todos los roles (requiere rol `admin` o `moderator`)
- `GET /roles/:id` - Obtener rol por ID (requiere rol `admin` o `moderator`)
- `PUT /roles/:id` - Actualizar rol (requiere rol `admin`)
- `DELETE /roles/:id` - Eliminar rol (requiere rol `admin`)
- `POST /roles/:id/permissions` - Asignar permisos a un rol (requiere rol `admin`)
- `DELETE /roles/:id/permissions` - Remover permisos de un rol (requiere rol `admin`)

### 🔑 Permissions
Endpoints para gestión de permisos:
- `POST /permissions` - Crear nuevo permiso (requiere rol `admin`)
- `GET /permissions` - Listar todos los permisos (requiere rol `admin` o `moderator`)
- `GET /permissions?category=posts` - Filtrar permisos por categoría
- `GET /permissions/:id` - Obtener permiso por ID (requiere rol `admin` o `moderator`)
- `PUT /permissions/:id` - Actualizar permiso (requiere rol `admin`)
- `DELETE /permissions/:id` - Eliminar permiso (requiere rol `admin`)

## Autenticación con JWT

La mayoría de los endpoints requieren autenticación. Sigue estos pasos para autenticarte en Swagger:

### Paso 1: Registrar un Usuario

1. Expande el endpoint `POST /auth/register` en la sección **Auth**
2. Haz clic en **Try it out**
3. Ingresa los datos del usuario:
```json
{
  "email": "admin@ejemplo.com",
  "password": "Password123!",
  "name": "Administrador"
}
```
4. Haz clic en **Execute**
5. Si el registro es exitoso, recibirás una respuesta con el usuario creado y un `access_token`

### Paso 2: Iniciar Sesión

1. Expande el endpoint `POST /auth/login` en la sección **Auth**
2. Haz clic en **Try it out**
3. Ingresa las credenciales:
```json
{
  "email": "admin@ejemplo.com",
  "password": "Password123!"
}
```
4. Haz clic en **Execute**
5. Copia el `access_token` de la respuesta

### Paso 3: Autenticarse en Swagger

1. Haz clic en el botón **Authorize** 🔓 en la parte superior derecha de la página
2. Se abrirá un modal titulado "Available authorizations"
3. En el campo **Value**, pega el token JWT que copiaste (NO incluyas la palabra "Bearer")
4. Haz clic en **Authorize**
5. Haz clic en **Close**

Ahora verás un candado cerrado 🔒 en todos los endpoints protegidos, indicando que estás autenticado.

### Paso 4: Cerrar Sesión en Swagger

Para desautenticarte:
1. Haz clic nuevamente en el botón **Authorize** 🔒
2. Haz clic en **Logout**

## Endpoints Disponibles

### Indicadores Visuales

- 🔓 **Candado abierto**: Endpoint público (no requiere autenticación)
- 🔒 **Candado cerrado**: Endpoint protegido (requiere JWT token)
- **Verde (POST)**: Crear recursos
- **Azul (GET)**: Obtener/listar recursos
- **Naranja (PUT/PATCH)**: Actualizar recursos
- **Rojo (DELETE)**: Eliminar recursos

### Estados de Respuesta

Cada endpoint muestra los posibles códigos de estado HTTP:

- **200 OK**: Solicitud exitosa (GET, PUT, PATCH)
- **201 Created**: Recurso creado exitosamente (POST)
- **204 No Content**: Recurso eliminado exitosamente (DELETE)
- **400 Bad Request**: Error de validación en los datos enviados
- **401 Unauthorized**: No autenticado o token inválido/expirado
- **403 Forbidden**: Sin permisos suficientes para realizar la acción
- **404 Not Found**: Recurso no encontrado
- **409 Conflict**: Conflicto con recursos existentes (ej: email duplicado)

## Cómo Probar los Endpoints

### 1. Endpoints Públicos (sin autenticación)

Los siguientes endpoints NO requieren autenticación:
- `GET /posts` - Listar todos los posts
- `GET /posts/active` - Listar posts activos
- `GET /posts/:id` - Obtener post específico

Para probarlos:
1. Expande el endpoint que quieres probar
2. Haz clic en **Try it out**
3. Completa los parámetros requeridos (si los hay)
4. Haz clic en **Execute**
5. Observa la respuesta en la sección **Responses**

### 2. Endpoints Protegidos (con autenticación)

Para endpoints que requieren autenticación:
1. Primero, autentícate siguiendo los pasos de la sección [Autenticación con JWT](#autenticación-con-jwt)
2. Expande el endpoint protegido (verás un candado 🔒)
3. Haz clic en **Try it out**
4. Completa el cuerpo de la solicitud y/o parámetros
5. Haz clic en **Execute**
6. Observa la respuesta

### 3. Interpretar las Respuestas

Swagger muestra varios detalles de la respuesta:

- **Response body**: El cuerpo de la respuesta en formato JSON
- **Response headers**: Encabezados HTTP de la respuesta
- **Response code**: Código de estado HTTP
- **Curl**: Comando curl equivalente que puedes copiar y ejecutar en terminal

## Ejemplos de Uso

### Ejemplo 1: Flujo Completo de Autenticación

```
1. POST /auth/register
   Body: {
     "email": "usuario@ejemplo.com",
     "password": "SecurePass123!",
     "name": "Usuario Prueba"
   }
   Respuesta: 201 Created + access_token

2. POST /auth/login
   Body: {
     "email": "usuario@ejemplo.com",
     "password": "SecurePass123!"
   }
   Respuesta: 200 OK + access_token

3. Authorize con el token

4. GET /auth/profile
   Respuesta: 200 OK + información del usuario con roles y permisos
```

### Ejemplo 2: Crear y Gestionar un Post

```
1. Autenticarse (seguir Ejemplo 1)

2. POST /posts (requiere permiso create:posts)
   Body: {
     "title": "Mi primer post",
     "content": "Contenido del post"
   }
   Respuesta: 201 Created

3. GET /posts
   Respuesta: 200 OK + array de posts

4. PUT /posts/1 (requiere permiso edit:posts)
   Body: {
     "title": "Título actualizado"
   }
   Respuesta: 200 OK + post actualizado

5. PATCH /posts/1/toggle (requiere permiso publish:posts)
   Respuesta: 200 OK + post con estado cambiado

6. DELETE /posts/1 (requiere permiso delete:posts)
   Respuesta: 204 No Content
```

### Ejemplo 3: Gestión de Roles y Permisos

```
1. Autenticarse como admin

2. GET /permissions
   Respuesta: 200 OK + lista de todos los permisos

3. GET /permissions?category=posts
   Respuesta: 200 OK + permisos filtrados por categoría "posts"

4. POST /roles (requiere rol admin)
   Body: {
     "name": "Editor de Blog",
     "slug": "blog-editor",
     "description": "Rol para editores del blog",
     "permissionIds": [1, 2, 3, 4]
   }
   Respuesta: 201 Created

5. GET /roles
   Respuesta: 200 OK + lista de roles con sus permisos

6. POST /roles/5/permissions (agregar más permisos)
   Body: {
     "permissionIds": [5, 6]
   }
   Respuesta: 200 OK + rol actualizado
```

## Exportar Documentación

### Formato JSON

Puedes obtener la especificación OpenAPI completa en formato JSON:

```bash
# Opción 1: Desde el navegador
http://localhost:3000/api-json

# Opción 2: Usando curl
curl http://localhost:3000/api-json > openapi.json

# Opción 3: Usando wget
wget http://localhost:3000/api-json -O openapi.json
```

### Importar en Otras Herramientas

El archivo JSON exportado es compatible con:

- **Postman**: Importa el archivo JSON para crear una colección completa
- **Insomnia**: Importa como especificación OpenAPI
- **Swagger Editor**: Edita y visualiza la documentación
- **API Testing Tools**: Genera tests automáticos basados en la especificación

### Generar Cliente API

Puedes usar herramientas como `openapi-generator` para generar clientes en diferentes lenguajes:

```bash
# Instalar openapi-generator
npm install -g @openapitools/openapi-generator-cli

# Generar cliente TypeScript
openapi-generator-cli generate -i http://localhost:3000/api-json -g typescript-axios -o ./api-client

# Generar cliente Python
openapi-generator-cli generate -i http://localhost:3000/api-json -g python -o ./api-client-python
```

## Solución de Problemas

### Problema 1: Swagger UI no carga

**Síntomas**: La página http://localhost:3000/api no se carga o muestra error 404

**Soluciones**:
```bash
# 1. Verificar que el servidor esté corriendo
npm run start:dev

# 2. Verificar que el puerto 3000 esté libre
lsof -i :3000

# 3. Reconstruir el proyecto
npm run build
npm run start:prod
```

### Problema 2: Token JWT no funciona

**Síntomas**: Recibes error 401 Unauthorized incluso después de autenticarte

**Soluciones**:
1. Verifica que copiaste el token completo (sin espacios adicionales)
2. NO incluyas la palabra "Bearer" al pegar el token en Swagger
3. Verifica que el token no haya expirado (duración: 24 horas)
4. Cierra sesión y vuelve a autenticarte con un nuevo token

### Problema 3: Error 403 Forbidden

**Síntomas**: Recibes error 403 al intentar acceder a un endpoint

**Causas y soluciones**:
- **Falta de rol**: Tu usuario no tiene el rol requerido (admin, moderator, etc.)
  - Solución: Ejecuta el seed para crear usuarios con roles: `npm run seed`
- **Falta de permiso**: Tu usuario no tiene el permiso específico requerido
  - Solución: Asigna el permiso necesario al rol de tu usuario usando los endpoints de roles

### Problema 4: Esquemas no se muestran correctamente

**Síntomas**: Los esquemas de datos (DTOs) no aparecen o están incompletos

**Soluciones**:
```bash
# 1. Limpiar cache y reconstruir
rm -rf dist node_modules
npm install
npm run build

# 2. Verificar que todos los DTOs tengan decoradores @ApiProperty
# Los decoradores deben estar en todas las propiedades de los DTOs
```

### Problema 5: CORS al probar desde otra aplicación

**Síntomas**: Error de CORS al intentar hacer peticiones desde un frontend

**Solución**: El proyecto ya tiene CORS habilitado en `main.ts`:
```typescript
app.enableCors({
  origin: true, // En producción, especifica los orígenes permitidos
  credentials: true,
});
```

Para producción, modifica el origen permitido:
```typescript
app.enableCors({
  origin: ['https://tu-dominio.com', 'https://www.tu-dominio.com'],
  credentials: true,
});
```

## Recursos Adicionales

### Documentación Oficial

- [NestJS Swagger](https://docs.nestjs.com/openapi/introduction)
- [Swagger UI](https://swagger.io/tools/swagger-ui/)
- [OpenAPI Specification](https://swagger.io/specification/)

### Archivos de Documentación del Proyecto

- `README.md` - Guía general del proyecto
- `ROLES_PERMISSIONS_DOCUMENTATION.md` - Documentación detallada del sistema RBAC
- `SWAGGER_DOCUMENTATION.md` - Este archivo

### Scripts Útiles

```bash
# Iniciar servidor en desarrollo
npm run start:dev

# Compilar proyecto
npm run build

# Ejecutar seeds (crear datos iniciales)
npm run seed

# Ejecutar migraciones
npm run typeorm migration:run

# Crear nueva migración
npm run typeorm migration:create -- -n NombreMigracion
```

---

**¡Disfruta explorando y probando la API con Swagger!** 🚀

Si encuentras algún problema o tienes sugerencias, no dudes en abrir un issue en el repositorio del proyecto.
