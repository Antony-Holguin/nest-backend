import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { CityService } from '../../city/city.service/city.service';
import { City } from 'src/country/entities/city.entity';
import { CreateCityDto } from 'src/country/dto/create-city-dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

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

    @Post()
    async create(@Body() city:CreateCityDto, @Req() req:any){
        //console.log('aaa')
        
        const created_by_id = req.user.id;
        //console.log(userId,countryId)
        return await this.cityService.create(city,created_by_id);
    }
}
