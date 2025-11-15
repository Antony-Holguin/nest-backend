import { Controller, Post, Body, UseGuards, Get, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Registrar nuevo usuario',
    description: 'Crea una nueva cuenta de usuario en el sistema. El usuario recibe automáticamente el rol "Usuario" por defecto.',
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'Usuario registrado exitosamente',
    schema: {
      example: {
        user: {
          id: 1,
          email: 'usuario@ejemplo.com',
          name: 'Juan Pérez',
          createdAt: '2025-11-11T20:00:00.000Z',
          updatedAt: '2025-11-11T20:00:00.000Z',
          roles: [
            {
              id: 4,
              name: 'Usuario',
              slug: 'user',
            },
          ],
        },
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'El email ya está registrado',
  })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(
      registerDto.email,
      registerDto.password,
      registerDto.name,
    );
  }

  @Post('login')
  @ApiOperation({
    summary: 'Iniciar sesión',
    description: 'Autentica un usuario y devuelve un token JWT para acceder a los endpoints protegidos.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login exitoso',
    schema: {
      example: {
        user: {
          id: 1,
          email: 'usuario@ejemplo.com',
          name: 'Juan Pérez',
          roles: [
            {
              id: 4,
              name: 'Usuario',
              slug: 'user',
              permissions: [
                {
                  id: 1,
                  name: 'Ver Posts',
                  slug: 'view:posts',
                },
              ],
            },
          ],
        },
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales inválidas',
  })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto.email, loginDto.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Obtener perfil del usuario autenticado',
    description: 'Devuelve la información del usuario actualmente autenticado, incluyendo sus roles y permisos.',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil obtenido exitosamente',
    schema: {
      example: {
        message: 'Perfil de usuario',
        user: {
          id: 1,
          email: 'usuario@ejemplo.com',
          name: 'Juan Pérez',
          roles: [
            {
              id: 4,
              name: 'Usuario',
              slug: 'user',
              permissions: [
                {
                  id: 1,
                  name: 'Ver Posts',
                  slug: 'view:posts',
                },
              ],
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado - Token inválido o expirado',
  })
  async getProfile(@Request() req: any) {
    return {
      message: 'Perfil de usuario',
      user: req.user,
    };
  }
}
