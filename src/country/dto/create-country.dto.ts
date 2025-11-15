import { IsNotEmpty, IsString } from "class-validator";
import { User } from "src/users/entities/user.entity";

export class CreateCountryDto {

    @IsString()
    @IsNotEmpty()
    name!:string;
    


}
