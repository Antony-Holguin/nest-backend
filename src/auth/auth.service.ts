import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name?: string) {
    // Verificar si el usuario ya existe
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    // Obtener el rol por defecto "user"
    const defaultRole = await this.roleRepository.findOne({ where: { slug: 'user' } });
    if (!defaultRole) {
      throw new Error('Rol por defecto no encontrado. Ejecuta el seed primero.');
    }

    // Crear el nuevo usuario
    const user = this.userRepository.create({
      email,
      password,
      ...(name && { name }),
      roles: [defaultRole],
    });

    const savedUser = await this.userRepository.save(user);

    // Retornar el usuario sin la contraseña
    const { password: _, ...userWithoutPassword } = savedUser;
    return {
      user: userWithoutPassword,
      access_token: this.generateToken(savedUser),
    };
  }

  async login(email: string, password: string) {
    // Buscar el usuario por email
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar la contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Retornar el usuario sin la contraseña
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      access_token: this.generateToken(user),
    };
  }

  async validateUser(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  private generateToken(user: User): string {
    const payload = { sub: user.id, email: user.email };
    return this.jwtService.sign(payload);
  }
}
