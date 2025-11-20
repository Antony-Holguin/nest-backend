import {
    registerDecorator,
    ValidationOptions,
    ValidationArguments,
    ValidatorConstraint,
    ValidatorConstraintInterface
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * PASO 1: Crear la clase constraint que implementa la lógica de validación
 *
 * @ValidatorConstraint - Decorador que marca esta clase como un validador personalizado
 * - name: nombre único para este validador
 * - async: true porque haremos consultas a la base de datos (operación asíncrona)
 */
@ValidatorConstraint({ name: 'EntityExists', async: true })
@Injectable() // Lo hacemos injectable para usar inyección de dependencias de NestJS
export class EntityExistsConstraint implements ValidatorConstraintInterface {

    /**
     * PASO 2: Inyectar DataSource de TypeORM
     * DataSource nos permite acceder a los repositorios de cualquier entidad
     */
    constructor(private dataSource: DataSource) {}

    /**
     * PASO 3: Implementar el método validate
     * Este método se ejecuta cuando class-validator valida el campo
     *
     * @param id - El valor que el usuario envió en el campo (ej: categoryId: 5)
     * @param args - Argumentos de validación que contienen metadata y constraints
     * @returns true si el ID existe en la BD, false si no existe
     */
    async validate(id: any, args: ValidationArguments): Promise<boolean> {
        // Si el ID es undefined o null, dejamos que otros validadores (@IsNotEmpty) lo manejen
        if (id === undefined || id === null) {
            return true;
        }

        /**
         * args.constraints[0] contiene la clase de entidad que pasamos en el decorador
         * Por ejemplo: @EntityExists(Category) -> entityClass = Category
         */
        const [entityClass] = args.constraints;

        /**
         * Obtenemos el repositorio de la entidad usando DataSource
         * Esto es dinámico - funciona para cualquier entidad que le pasemos
         */
        const repository = this.dataSource.getRepository(entityClass);

        /**
         * Buscamos en la base de datos si existe un registro con ese ID
         * findOne retorna el registro o null si no existe
         */
        const entity = await repository.findOne({
            where: { id }
        });

        /**
         * Convertimos el resultado a boolean:
         * - Si entity existe -> true (validación pasa)
         * - Si entity es null -> false (validación falla)
         */
        return !!entity;
    }

    /**
     * PASO 4: Definir el mensaje de error personalizado
     * Este método se ejecuta cuando la validación falla (validate retorna false)
     *
     * @param args - Contiene información sobre el campo y los constraints
     * @returns El mensaje de error que se mostrará al usuario
     */
    defaultMessage(args: ValidationArguments): string {
        const [entityClass] = args.constraints;

        /**
         * $value es un placeholder que class-validator reemplaza con el valor real
         * entityClass.name obtiene el nombre de la clase (ej: "Category", "State")
         *
         * Ejemplo de mensaje: "Category with id 999 does not exist"
         */
        return `${entityClass.name} with id $value does not exist`;
    }
}

/**
 * PASO 5: Crear el decorador @EntityExists para usar en los DTOs
 * Esta es una función factory que crea decoradores personalizados
 *
 * @param entity - La clase de entidad a validar (Category, State, etc.)
 * @param validationOptions - Opciones opcionales como message personalizado, groups, etc.
 * @returns Una función decoradora
 */
export function EntityExists(
    entity: any,
    validationOptions?: ValidationOptions
) {
    /**
     * PASO 6: Retornar la función decoradora
     * Esta función se ejecuta cuando usamos @EntityExists en una propiedad
     *
     * @param object - La instancia del DTO
     * @param propertyName - El nombre de la propiedad decorada (ej: "categoryId")
     */
    return function (object: Object, propertyName: string) {
        /**
         * PASO 7: Registrar el decorador con class-validator
         * Aquí conectamos nuestra validación personalizada con el sistema de class-validator
         *
         * Nota: Usamos un objeto vacío como valor por defecto para cumplir con
         * exactOptionalPropertyTypes: true en tsconfig.json
         */
        const options: ValidationOptions = validationOptions !== undefined
            ? validationOptions
            : {};

        registerDecorator({
            target: object.constructor,        // La clase del DTO (CreatePropertyDto)
            propertyName: propertyName,        // El nombre del campo ("categoryId")
            options: options,                  // Opciones como mensaje personalizado (nunca undefined)
            constraints: [entity],             // La entidad a validar (pasada a validate())
            validator: EntityExistsConstraint, // Nuestra clase de validación
        });
    };
}
