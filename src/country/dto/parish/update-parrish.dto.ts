import { PartialType } from "@nestjs/swagger";
import { CreateParrishDto } from "./create-parrish.dto";

export class UpdateParrishDto extends PartialType(CreateParrishDto){}
