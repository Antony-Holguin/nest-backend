import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateCountryDto } from './dto/update-country.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Country } from './entities/country.entity';

import { Repository } from 'typeorm';

@Injectable()
export class CountryService {

  constructor(
    @InjectRepository(Country)
    private countryRepository: Repository<Country>,
  ) { }


  async create(createCountryDto: CreateCountryDto, userId: number) {
    const country = this.countryRepository.create({
      ...createCountryDto,
      createdById: userId,
    });
    //console.log(country,userId)
    //return
    return await this.countryRepository.save(country);
    //return 'This action adds a new country';
  }

  async findAll(): Promise<Country[]> {
    //return `This action returns all country`;
    //return await this.countryRepository.find();
    return await this.countryRepository.find({
      where: {
        active: true
      }
    });
  }

  async findOne(id: number): Promise<Country> {
    //return `This action returns a #${id} country`;
    //const countryId = id;
    //return this.countryRepository.find({where:});
    const country = await this.countryRepository.findOne({ where: { id } });
    if (!country) {
      throw new NotFoundException(`Country with ID ${id} not found`);
    }
    return country;
  }

  async update(id: number, updateCountryDto: UpdateCountryDto): Promise<Country> {
    //return `This action updates a #${id} country`;
    //const post = await this.findOne(id);
    const country = await this.findOne(id);
    //Mapear el objecto encontrado con mi request convertido en DTO
    //Ejemplo: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign
    Object.assign(country, updateCountryDto);
    return await this.countryRepository.save(country);
    //Object.assign(post, updatePostDto);
    //return await this.postRepository.save(post);
  }

  remove(id: number) {
    return `This action removes a #${id} country`;
  }

  async toggleStatus(id: number): Promise<Country> {
    const country = await this.findOne(id);
    country.active = !country.active;
    return await this.countryRepository.save(country);
  }
  async findAllTree() {
    const countries = await this.countryRepository.find({
      where: { active: true },
      relations: ['cities', 'cities.parishes'],
    });

    return countries.map((country) => ({
      key: String(country.id),
      data: {
        name: country.name,
        type: 'Country',
      },
      children: country.cities.map((city) => ({
        key: `${country.id}-${city.id}`,
        data: {
          cityId: city.id,
          name: city.name,
          type: 'City',
        },
        children: city.parishes.map((parish) => ({
          key: `${country.id}-${city.id}-${parish.id}`,
          data: {
            name: parish.name,
            type: 'Parish',
          },
        })),
      })),
    }));
  }
}
