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

  async remove(id: number): Promise<Country> {
    //Just set active to false
    const country = await this.findOne(id);
    country.active = false;
    return await this.countryRepository.save(country);

  }

  async toggleStatus(id: number): Promise<Country> {
    const country = await this.findOne(id);
    country.active = !country.active;
    return await this.countryRepository.save(country);
  }
  async findAllTree() {
    /** 
    const countries = await this.countryRepository.find({
      where: { active: true },
      relations: ['cities', 'cities.parishes'],
    });
    **/
   //Ejemplo de como quedaria
   /**
 * Resultado esperado:
 * 
 * [
 *   {
 *     id: 1,
 *     name: 'Ecuador',
 *     active: true,
 *     cities: [
 *       {
 *         id: 1,
 *         name: 'Quito',
 *         active: true,
 *         parishes: [
 *           { id: 1, name: 'La Mariscal', active: true },
 *           { id: 2, name: 'Iñaquito', active: true },
 *           { id: 3, name: 'Kennedy', active: true }
 *         ]
 *       },
 *       {
 *         id: 2,
 *         name: 'Guayaquil',
 *         active: true,
 *         parishes: [
 *           { id: 4, name: 'Urdesa', active: true },
 *           { id: 5, name: 'Centro', active: true }
 *         ]
 *       }
 *       // No incluye ciudades con active: false
 *     ]
 *   },
 *   {
 *     id: 2,
 *     name: 'Colombia',
 *     active: true,
 *     cities: [
 *       {
 *         id: 6,
 *         name: 'Bogotá',
 *         active: true,
 *         parishes: []  // Si no tiene parroquias activas, array vacío
 *       }
 *     ]
 *   }
 *   // No incluye países con active: false
 * ]
 * 
 * Notas:
 * - Solo trae países activos (active = true)
 * - Solo trae ciudades activas de esos países
 * - Solo trae parroquias activas de esas ciudades
 * - Las relaciones son anidadas: country -> cities -> parishes
 * - Si una ciudad no tiene parroquias activas, cities.parishes será un array vacío []
 * - Si un país no tiene ciudades activas, cities será un array vacío []
 */
   const countries = await this.countryRepository.createQueryBuilder('country')
      .leftJoinAndSelect('country.cities', 'city', 'city.active = :active', { active: true })
      .leftJoinAndSelect('city.parishes', 'parish', 'parish.active = :active', { active: true })
      .where('country.active = :active', { active: true })
      .getMany();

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
            parishId: parish.id,
            name: parish.name,
            type: 'Parish',
          },
        })),
      })),
    }));
  }
}
