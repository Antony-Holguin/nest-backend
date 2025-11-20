import { Global, Module } from '@nestjs/common';
import { EntityExistsConstraint } from './validators/entity-exists.validator';

/**
 * Módulo común para validadores y utilidades compartidas
 *
 * @Global - Hace que este módulo sea global, así no necesitamos importarlo
 *          en cada módulo que quiera usar el validador EntityExists
 */
@Global()
@Module({
    /**
     * providers - Registramos EntityExistsConstraint como provider
     * Esto permite que NestJS inyecte DataSource en el constructor del validador
     */
    providers: [EntityExistsConstraint],

    /**
     * exports - Exportamos el validador para que esté disponible en otros módulos
     * Aunque el módulo es @Global, es buena práctica exportar explícitamente
     */
    exports: [EntityExistsConstraint],
})
export class CommonModule {}
