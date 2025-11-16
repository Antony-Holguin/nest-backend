import { PartialType } from "@nestjs/swagger";
import { CreateCityDto } from "./create-city-dto";

class UpdateCityDto extends PartialType(CreateCityDto){}