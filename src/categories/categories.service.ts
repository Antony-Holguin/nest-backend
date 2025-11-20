import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
//Usar autenticacion
export class CategoriesService {
    //Inyectar repositorio en constructor
    
    constructor(
      @InjectRepository(Category)
      private categoryRepository:Repository<Category>
    ){}

    async create(categoryDto:CreateCategoryDto,userId:number):Promise<Category>{
        const category = await this.categoryRepository.create({
          ...categoryDto,
          createdById:userId
        });

        return this.categoryRepository.save(category);
    }

    async findAll():Promise<Category[]>{
      return await this.categoryRepository.find({
        where:{active:true}
      });

    }

    async findOne(categoryId:number):Promise<Category>{
      const category = await this.categoryRepository.findOne({
         where: { id:categoryId } });
      if(!category){
        throw new NotFoundException(`The category with the Id: ${categoryId} does not exist`);
      }
        return category;
    }

    async update(categoryId:number, updateCategoryDto:UpdateCategoryDto):Promise<Category>{
        const category = await this.findOne(categoryId);
        Object.assign(category,updateCategoryDto);
        return await this.categoryRepository.save(category);
        
    }

    
}

