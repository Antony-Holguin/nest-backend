import {IsInt, IsNotEmpty, IsString} from 'class-validator';
export class CreateParrishDto {
    //Validaciones Aqui
    @IsString()
    @IsNotEmpty()
    name!:string;

    @IsInt()
    @IsNotEmpty()
    cityId!:number;

}
