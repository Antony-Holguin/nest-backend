import {IsString,IsNotEmpty } from 'class-validator';
export class CreateCityDto {
    //Datos a insertar y validacion
    @IsString()
    @IsNotEmpty()
    name!:string;
}
