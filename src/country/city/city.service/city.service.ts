import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { City } from '../../entities/city.entity';
import { Repository } from 'typeorm';
import { CreateCityDto } from 'src/country/dto/create-city-dto';
import { UpdateCityDto } from 'src/country/dto/update-city-dto';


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

    async findOne(id:number):Promise<City> {
        const city = await this.cityRepository.findOne({where:{id}});
        if(!city){
            throw new NotFoundException(`The city with the id ${id}, was not found`)
        }

        return city;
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

    async update(id:number,updateCityDto:UpdateCityDto){
        //const post = await this.findOne(id);
        const city = await this.findOne(id);
        Object.assign(city,updateCityDto);
        //Mapear el objecto encontrado con mi request convertido en DTO
        //Ejemplo:
        //  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign
       return await this.cityRepository.save(city);
    }

    async delete(id:number){
        const city = await this.findOne(id);
        city.active = false;
        return await this.cityRepository.save(city);
    }

   

}
