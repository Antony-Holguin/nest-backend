import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user || !user.roles) {
      return false;
    }

    // Recopilar todos los permisos del usuario desde sus roles
    const userPermissions: string[] = [];
    user.roles?.forEach((role: any) => {
      role.permissions?.forEach((permission: any) => {
        if (!userPermissions.includes(permission.slug)) {
          userPermissions.push(permission.slug);
        }
      });
    });

    // Verificar si el usuario tiene todos los permisos requeridos
    return requiredPermissions.every((permission) =>
      userPermissions.includes(permission)
    );
  }
}
