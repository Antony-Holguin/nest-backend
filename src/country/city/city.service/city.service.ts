import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { City } from '../../entities/city.entity';
import { Repository } from 'typeorm';
import { CreateCityDto } from 'src/country/dto/create-city-dto';

@Injectable()
export class CityService {
    //INjectar repositorio
    constructor(
         @InjectRepository(City)
        private cityRepository: Repository<City>
    ){}

    
    async findAll():Promise<City[]> {
        return await this.cityRepository.find({
            where:{active:true}
        });
    }

    async create(createCityDto:CreateCityDto, userId:number):Promise<City>{
        //EL create solo crea el objeto, no lo guarda
        /** **/
        const city = this.cityRepository.create({
        ...createCityDto,
        createdById:userId,
       });
       return await this.cityRepository.save(city);
    }

}
