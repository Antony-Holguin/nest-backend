import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ParishService } from '../parish/parish.service';
import { Parroquish } from '../entities/parroquish.entity';
import { CreateParrishDto } from '../dto/parish/create-parrish.dto';
import { UpdateParrishDto } from '../dto/parish/update-parrish.dto';

@Controller('parishes')
@UseGuards(JwtAuthGuard) // Proteger todas las rutas, si quiero solo una, ponerla en el metodo del controlador
export class ParishController {

    //Inyectar servicio
    constructor(private parishService:ParishService){}

    @Post()
    async create(@Body() parishDto:CreateParrishDto, @Req() req:any):Promise<Parroquish>{
        console.log(parishDto)
        const userId = req.user.id;
        return await this.parishService.create(parishDto,userId);
    }

    @Get()
    async findAll():Promise<Parroquish[]>{
        return await this.parishService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id',ParseIntPipe) id:number):Promise<Parroquish>{
        return this.parishService.findOne(id);
    }

    @Put(':id')
    async update(@Body() updateParishDto:UpdateParrishDto,@Param('id',ParseIntPipe) id:number):Promise<Parroquish>{
        
        return await this.parishService.update(id,updateParishDto);

    }

    @Delete(':id')
    async delete(@Param('id',ParseIntPipe) id:number):Promise<Parroquish>{
        return await this.parishService.delete(id);
    }
    
}
