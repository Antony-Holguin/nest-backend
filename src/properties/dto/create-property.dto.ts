import {
    IsNotEmpty,
    IsNumber,
    IsString,
    IsBoolean,
    IsOptional,
    IsEnum,
    Min,
    MaxLength,
    IsPositive
} from "class-validator";
import { PropertyStatusEnum } from "../enums/propertyStatus.enum";

/**
 * Importar las entidades para validar que los IDs existen en la BD
 */
import { Category } from "../../categories/entities/category.entity";
import { Country } from "../../country/entities/country.entity";
import { City } from "../../country/entities/city.entity";
import { Parroquish } from "../../country/entities/parroquish.entity";
import { User } from "../../users/entities/user.entity";

/**
 * Importar el validador personalizado
 */
import { EntityExists } from "../../common/validators/entity-exists.validator";

export class CreatePropertyDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    title!: string;

    @IsString()
    @IsNotEmpty()
    description!: string;

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsNotEmpty()
    @IsPositive()
    price!: number;

    // Measurements
    @IsNumber({ maxDecimalPlaces: 2 })
    @IsNotEmpty()
    @IsPositive()
    totalArea!: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsOptional()
    @IsPositive()
    builtArea?: number;

    // Espacios
    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    rooms!: number;

    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    bathrooms!: number;

    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    parkingSpaces!: number;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    kitchens!: number;

    // Ubicación detallada
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    address!: string;

    @IsString()
    @IsOptional()
    @MaxLength(20)
    zipCode?: string;

    @IsNumber({ maxDecimalPlaces: 7 })
    @IsOptional()
    latitude?: number;

    @IsNumber({ maxDecimalPlaces: 7 })
    @IsOptional()
    longitude?: number;

    // Campos extras
    @IsNumber()
    @IsOptional()
    @Min(0)
    propertyAge?: number;

    @IsNumber()
    @IsOptional()
    @Min(1)
    floorNumber?: number;

    @IsNumber()
    @IsOptional()
    @Min(1)
    totalFloors?: number;

    @IsBoolean()
    @IsOptional()
    furnished?: boolean;

    @IsBoolean()
    @IsOptional()
    arePetsAllowed?: boolean;

    // Foreign Keys
    /**
     * countryId - ID del país donde está ubicada la propiedad
     *
     * Validaciones:
     * @IsNumber() - Verifica que sea un número
     * @IsNotEmpty() - Verifica que no esté vacío
     * @EntityExists(Country) - VALIDACIÓN PERSONALIZADA
     *   - Busca en la tabla de países si existe un registro con este ID
     *   - Si no existe, retorna: "Country with id {valor} does not exist"
     */
    @IsNumber()
    @IsNotEmpty()
    @EntityExists(Country, { message: 'El país especificado no existe' })
    countryId!: number;

    /**
     * cityId - ID de la ciudad donde está ubicada la propiedad
     *
     * @EntityExists(City) - Valida que la ciudad exista en la base de datos
     * El segundo parámetro permite personalizar el mensaje de error
     */
    @IsNumber()
    @IsNotEmpty()
    @EntityExists(City, { message: 'La ciudad especificada no existe' })
    cityId!: number;

    /**
     * stateId - ID de la parroquia (parrishId)
     *
     * @EntityExists(Parroquish) - Valida que la parroquia exista
     * Nota: En tu base de datos se llama "parroquish" pero el campo es stateId
     */
    @IsNumber()
    @IsNotEmpty()
    @EntityExists(Parroquish, { message: 'La parroquia especificada no existe' })
    stateId!: number; // parrishId

    /**
     * categoryId - ID de la categoría de la propiedad (casa, apartamento, etc.)
     *
     * @EntityExists(Category) - Esta es la validación que querías
     * Cuando el usuario envíe categoryId: 5, el validador:
     * 1. Recibe el valor 5
     * 2. Busca en la tabla categories WHERE id = 5
     * 3. Si encuentra el registro -> validación pasa ✓
     * 4. Si NO encuentra -> validación falla y retorna error ✗
     */
    @IsNumber()
    @IsNotEmpty()
    @EntityExists(Category, { message: 'La categoría especificada no existe' })
    categoryId!: number;

    /**
     * createdById - ID del usuario que crea la propiedad
     *
     * @EntityExists(User) - Valida que el usuario exista en el sistema
     * Esto previene que se asignen propiedades a usuarios inexistentes
     */
    @IsNumber()
    @IsNotEmpty()
    @EntityExists(User, { message: 'El usuario especificado no existe' })
    createdById!: number;

    // Status
    @IsEnum(PropertyStatusEnum)
    @IsOptional()
    status?: PropertyStatusEnum;

    @IsBoolean()
    @IsOptional()
    active?: boolean;
}