import { IsNotEmpty, IsString, IsInt} from "class-validator";

export class CreateCityDto{
    @IsString()
    @IsNotEmpty()
    name!:string;

    @IsInt()
    @IsNotEmpty()
    countryId!:number;
}