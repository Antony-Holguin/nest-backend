import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('NestJS API con Autenticación y RBAC')
    .setDescription(`
      API RESTful con autenticación JWT y sistema de Roles y Permisos granulares.

      ## Características

      - **Autenticación JWT**: Sistema completo de registro, login y protección de rutas
      - **RBAC**: Control de acceso basado en roles (Admin, Moderador, Editor, Usuario)
      - **Permisos Granulares**: 18 permisos organizados en 4 categorías
      - **CRUD de Posts**: Gestión completa de publicaciones
      - **Gestión de Roles**: API para administrar roles y permisos

      ## Autenticación

      1. Registra un usuario en \`/auth/register\`
      2. Inicia sesión en \`/auth/login\` para obtener tu token JWT
      3. Usa el token en el botón "Authorize" arriba (formato: \`Bearer <token>\`)
      4. Los nuevos usuarios reciben el rol "Usuario" por defecto

      ## Roles Disponibles

      - **Administrador**: Acceso completo al sistema
      - **Moderador**: Puede moderar contenido y gestionar usuarios
      - **Editor**: Puede crear y editar posts
      - **Usuario**: Rol básico (asignado por defecto)
    `)
    .setVersion('1.0')
    .setContact(
      'Equipo de Desarrollo',
      'https://github.com/tu-usuario/nestjs-postgres-project',
      'soporte@tuapp.com'
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addTag('Auth', 'Endpoints de autenticación y gestión de usuarios')
    .addTag('Posts', 'Gestión de publicaciones')
    .addTag('Roles', 'Administración de roles del sistema')
    .addTag('Permissions', 'Administración de permisos')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Ingresa tu token JWT obtenido del endpoint /auth/login',
        in: 'header',
      },
      'JWT-auth', // Este nombre se usa en los decoradores @ApiBearerAuth()
    )
    .addServer('http://localhost:3000', 'Servidor de Desarrollo')
    .addServer('https://api.tuapp.com', 'Servidor de Producción')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customSiteTitle: 'NestJS API - Documentación',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info { margin: 50px 0; }
      .swagger-ui .info .title { font-size: 3em; }
    `,
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`\n🚀 Aplicación corriendo en: http://localhost:${port}`);
  console.log(`📚 Documentación Swagger: http://localhost:${port}/api`);
  console.log(`📋 JSON OpenAPI: http://localhost:${port}/api-json\n`);
}
bootstrap();
