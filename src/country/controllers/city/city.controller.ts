import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { CityService } from '../../city/city.service/city.service';
import { City } from 'src/country/entities/city.entity';
import { CreateCityDto } from 'src/country/dto/create-city-dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UpdateCityDto } from 'src/country/dto/update-city-dto';

@Controller('city')
@UseGuards(JwtAuthGuard)
export class CityController {
    //Inyectar servicio en controlador
    constructor(private readonly cityService:CityService){}
    //Decoradores con metodos HTTP
    @Get()
    async findAll():Promise<City[]>{
        return await this.cityService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id',ParseIntPipe) id:number):Promise<City>{
        return await this.cityService.findOne(id);
    }

    @Post()
    async create(@Body() city:CreateCityDto, @Req() req:any){
        //console.log('aaa')
        
        const created_by_id = req.user.id;
        //console.log(userId,countryId)
        return await this.cityService.create(city,created_by_id);
    }

    @Delete(':id')
    async delete(@Param('id',ParseIntPipe) id:number):Promise<City>{
        return await this.cityService.delete(id);
    }

    @Put(':id')
    async update(@Param('id',ParseIntPipe) id:number, @Body() updateCityDto:UpdateCityDto):Promise<City>{
        return await this.cityService.update(id,updateCityDto);
    }
}
