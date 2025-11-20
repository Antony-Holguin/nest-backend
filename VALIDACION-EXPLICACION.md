# 📚 Explicación del Validador EntityExists

## 🎯 ¿Qué problema resuelve?

Cuando un usuario envía un request para crear una propiedad, puede enviar IDs que **no existen** en la base de datos:

```json
{
  "title": "Casa en venta",
  "categoryId": 999,  // ❌ Esta categoría no existe!
  "countryId": 888,   // ❌ Este país no existe!
  ...
}
```

Sin validación, TypeORM intentaría guardar estos IDs inexistentes y:
- **Opción 1:** Fallaría con un error de Foreign Key Constraint (error feo de base de datos)
- **Opción 2:** Si no hay FK constraints, guardaría datos inválidos

## ✅ Solución: Validador Personalizado

Creamos un validador que **verifica en la BD** si el ID existe ANTES de intentar guardar.

---

## 🔧 Componentes del Sistema

### 1️⃣ **EntityExistsConstraint** (src/common/validators/entity-exists.validator.ts)

Esta es la clase que contiene la **lógica de validación**:

```typescript
@ValidatorConstraint({ name: 'EntityExists', async: true })
@Injectable()
export class EntityExistsConstraint implements ValidatorConstraintInterface {
    constructor(private dataSource: DataSource) {}

    async validate(id: any, args: ValidationArguments): Promise<boolean> {
        // 1. Obtener la entidad que queremos validar
        const [entityClass] = args.constraints;

        // 2. Buscar en la BD si existe un registro con ese ID
        const repository = this.dataSource.getRepository(entityClass);
        const entity = await repository.findOne({ where: { id } });

        // 3. Retornar true si existe, false si no existe
        return !!entity;
    }

    defaultMessage(args: ValidationArguments): string {
        const [entityClass] = args.constraints;
        return `${entityClass.name} with id $value does not exist`;
    }
}
```

**¿Qué hace cada parte?**

- `@ValidatorConstraint({ async: true })` - Marca esta clase como validador asíncrono (porque hace queries a la BD)
- `@Injectable()` - Permite que NestJS inyecte dependencias (DataSource)
- `constructor(private dataSource: DataSource)` - Inyecta DataSource para acceder a los repositorios
- `validate(id, args)` - Método que se ejecuta para validar
- `defaultMessage(args)` - Mensaje de error si la validación falla

### 2️⃣ **EntityExists Decorator** (src/common/validators/entity-exists.validator.ts)

Esta es la función que **crea el decorador** `@EntityExists`:

```typescript
export function EntityExists(
    entity: any,
    validationOptions?: ValidationOptions
) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [entity],  // ← La entidad se pasa aquí
            validator: EntityExistsConstraint,
        });
    };
}
```

**¿Qué hace?**

- Es una **función factory** que crea decoradores personalizados
- Recibe la `entity` (Category, Country, etc.) y la pasa como constraint
- Usa `registerDecorator` para registrarse con class-validator
- Conecta el decorador con `EntityExistsConstraint`

### 3️⃣ **CommonModule** (src/common/common.module.ts)

Registra el validador como provider:

```typescript
@Global()
@Module({
    providers: [EntityExistsConstraint],  // ← Registra el validador
    exports: [EntityExistsConstraint],
})
export class CommonModule {}
```

**¿Por qué es necesario?**

- NestJS necesita saber que `EntityExistsConstraint` existe
- `@Global()` hace que esté disponible en toda la app
- Sin esto, DataSource no se inyectaría correctamente

### 3️⃣.5 **Configuración en main.ts** (CRÍTICO)

Para que los validadores personalizados puedan usar inyección de dependencias, debemos conectar class-validator con el contenedor de NestJS:

```typescript
import { useContainer } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ← ESTO ES CRÍTICO
  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  // ... resto del código
}
```

**¿Qué hace esto?**

- `useContainer()` le dice a class-validator que use el contenedor de DI de NestJS
- Esto permite que `EntityExistsConstraint` reciba `DataSource` en su constructor
- Sin esto, obtendrías el error: `Cannot read properties of undefined (reading 'getRepository')`

### 4️⃣ **Uso en el DTO** (src/properties/dto/create-property.dto.ts)

Finalmente, usamos el decorador en nuestro DTO:

```typescript
export class CreatePropertyDto {
    @IsNumber()
    @IsNotEmpty()
    @EntityExists(Category, { message: 'La categoría no existe' })
    categoryId!: number;

    @IsNumber()
    @IsNotEmpty()
    @EntityExists(Country, { message: 'El país no existe' })
    countryId!: number;
}
```

---

## 🔄 Flujo Completo de Validación

Cuando un usuario hace un POST request:

```
1. Usuario envía JSON:
   {
     "categoryId": 5,
     "countryId": 2,
     ...
   }
   ↓

2. NestJS recibe el request y lo pasa por ValidationPipe

3. class-validator procesa los decoradores del DTO:
   - @IsNumber() → ✓ Es número
   - @IsNotEmpty() → ✓ No está vacío
   - @EntityExists(Category) → 🔍 Ejecuta validación personalizada

4. EntityExistsConstraint.validate() se ejecuta:
   a) Recibe: id = 5, entityClass = Category
   b) Obtiene el repositorio: dataSource.getRepository(Category)
   c) Busca: repository.findOne({ where: { id: 5 } })
   d) Si encuentra → retorna true ✓
   e) Si NO encuentra → retorna false ✗

5. Si alguna validación falla:
   - Se retorna un error 400 Bad Request
   - Con el mensaje: "La categoría especificada no existe"

6. Si todas las validaciones pasan:
   - El request continúa al controller
   - Luego al service
   - Y finalmente se guarda en la BD
```

---

## 💡 Ventajas de este Enfoque

### ✅ Reutilizable
El decorador `@EntityExists` funciona con **cualquier entidad**:

```typescript
@EntityExists(Category)   // Valida categorías
@EntityExists(User)       // Valida usuarios
@EntityExists(Product)    // Valida productos
// etc...
```

### ✅ Mensajes personalizables
Puedes personalizar el mensaje de error:

```typescript
@EntityExists(Category, { message: 'Categoría inválida' })
@EntityExists(Category, { message: 'Category does not exist' })
@EntityExists(Category) // Usa mensaje por defecto
```

### ✅ Validación temprana
Detecta errores **antes** de llegar a la base de datos.

### ✅ Errores claros
En lugar de errores crípticos de SQL, el usuario recibe:

```json
{
  "statusCode": 400,
  "message": [
    "La categoría especificada no existe",
    "El país especificado no existe"
  ],
  "error": "Bad Request"
}
```

---

## 🧪 Ejemplo de Uso Real

### Request Válido ✓

```bash
POST /properties
{
  "title": "Casa en venta",
  "categoryId": 1,    // ✓ Existe en BD
  "countryId": 5,     // ✓ Existe en BD
  "price": 150000,
  ...
}
```

**Resultado:** ✓ 201 Created

### Request Inválido ✗

```bash
POST /properties
{
  "title": "Casa en venta",
  "categoryId": 999,  // ✗ NO existe en BD
  "countryId": 5,     // ✓ Existe en BD
  "price": 150000,
  ...
}
```

**Resultado:** ✗ 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["La categoría especificada no existe"],
  "error": "Bad Request"
}
```

---

## 🔑 Conceptos Clave

### Decoradores en TypeScript
Los decoradores son funciones que **modifican el comportamiento** de clases, métodos o propiedades:

```typescript
@MiDecorador()  // ← Esto es un decorador
class MiClase {}
```

### class-validator
Librería que valida objetos usando decoradores:
- `@IsString()` - Valida que sea string
- `@IsNumber()` - Valida que sea número
- `@IsEmail()` - Valida que sea email
- `@EntityExists()` - **Nuestro validador personalizado**

### Validadores Personalizados
class-validator permite crear **tus propios validadores**:

1. Crear una clase que implemente `ValidatorConstraintInterface`
2. Implementar método `validate()` con la lógica
3. Crear una función decoradora con `registerDecorator()`
4. Usarla en tus DTOs

### Inyección de Dependencias
NestJS inyecta automáticamente `DataSource` en el constructor:

```typescript
constructor(private dataSource: DataSource) {}
//          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
//          NestJS inyecta esto automáticamente
```

Para que funcione, el validador debe estar registrado como `provider` en un módulo.

---

## 📝 Resumen

1. **Creamos** un validador personalizado (`EntityExistsConstraint`)
2. **Registramos** el validador en CommonModule como provider
3. **Importamos** CommonModule en AppModule
4. **Configuramos** `useContainer()` en main.ts (CRÍTICO para DI)
5. **Usamos** `@EntityExists()` en nuestros DTOs
6. **class-validator** ejecuta la validación automáticamente
7. **Si falla**, retorna error 400 con mensaje claro
8. **Si pasa**, el request continúa normalmente

**Resultado:** Validación robusta y reutilizable que verifica la existencia de IDs en la base de datos ANTES de intentar guardar datos! 🎉

---

## ⚠️ Errores Comunes

### Error: "Cannot read properties of undefined (reading 'getRepository')"

**Causa:** No configuraste `useContainer()` en main.ts

**Solución:** Agrega esto en tu archivo main.ts:
```typescript
import { useContainer } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  useContainer(app.select(AppModule), { fallbackOnErrors: true }); // ← Agrega esto
  // ... resto del código
}
```

### Error: TypeScript "Type 'undefined' is not assignable to type 'ValidationOptions'"

**Causa:** Tienes `exactOptionalPropertyTypes: true` en tsconfig.json

**Solución:** Ya está manejado en el código - usamos una variable intermedia para garantizar que nunca sea undefined.
