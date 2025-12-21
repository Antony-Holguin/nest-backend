import { Injectable } from '@nestjs/common';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { Property } from './entities/property.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class PropertiesService {
  //Inyectar repositorio de TypeORM para la entidad Property
  constructor(
    @InjectRepository(Property)
        private propertyRepository: Repository<Property>,
  ){}

  async create(createPropertyDto: CreatePropertyDto, userId:number):Promise<Property> {
    //Create y despues save
    const property = this.propertyRepository.create({
      ...createPropertyDto,
      createdById: userId,
    });

    return await this.propertyRepository.save(property);
    
  }

  async findAll():Promise<Property[]>{
    return await this.propertyRepository.find({
      where:{
        active:true,
      },
      relations:['category'],
    });
  }

  async findOne(id: number) {
    return await this.propertyRepository.findOneBy({id});
  }

async findOneWithRelations():Promise<Property[] | null>{
  //return "Hola";
    return await this.propertyRepository.find({
      where:{
        active:true,
      },
      relations:['category'],
    });
  }

  update(id: number, updatePropertyDto: UpdatePropertyDto) {
    return `This action updates a #${id} property`;
  }

  remove(id: number) {
    return `This action removes a #${id} property`;
  }
}
