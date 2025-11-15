import { PartialType } from '@nestjs/swagger';
import { CreateCountryDto } from './create-country.dto';

//PartialType convierte todas las propiedades en opcionales, modifica tambien los decoradores
//si estan @isNotEmpty(), le pone @IsOptional()
/** 
 * Otras Utilidades Relacionadas
NestJS provee más helpers similares:
1. PickType - Selecciona algunos campos
export class LoginDto extends PickType(CreateUserDto, ['email', 'password']) {}

// Solo toma email y password de CreateUserDto
2. OmitType - Excluye algunos campos
export class UpdateUserDto extends OmitType(CreateUserDto, ['password']) {}

// Toma todos los campos excepto password
3. IntersectionType - Combina DTOs
export class CreatePostDto extends IntersectionType(
  CreateContentDto,
  CreateMetadataDto,
) {}

// Combina campos de ambos DTOs
4. Combinados
export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['password'])
) {}

// Todos los campos opcionales excepto password (que no existe)
 **/
export class UpdateCountryDto extends PartialType(CreateCountryDto) {}
