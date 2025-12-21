import { Injectable, NotFoundException } from '@nestjs/common';
import { Parroquish } from '../entities/parroquish.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateParrishDto } from '../dto/parish/create-parrish.dto';
import { throwError } from 'rxjs';
import { UpdateParrishDto } from '../dto/parish/update-parrish.dto';

@Injectable()
export class ParishService {
    //Inyectar repositorio
    constructor(
        @InjectRepository(Parroquish)
        private parroquishRepository: Repository<Parroquish>
    ){}

    async create(parishDto:CreateParrishDto, userId:number):Promise<Parroquish>{
        //Capturar id de usuario del request
        const userCreatedById = userId;
        const parish = this.parroquishRepository.create(
            {
                ...parishDto,
                createdById:userCreatedById
            }
        );
        return this.parroquishRepository.save(parish);
    }

    async findAll():Promise<Parroquish[]>{
        return await this.parroquishRepository.find({
            where:{
                active:true
            }
        });
    }

    async findOne(id:number):Promise<Parroquish>{
        const parrish = await this.parroquishRepository.findOne({
            where:{id}
        });
        if(!parrish){
            throw new NotFoundException(`The parish with the id ${id}, was not found`)
        }

        return parrish;
    }

    async update(id:number,updateParishDto:UpdateParrishDto){
        const parish = await this.findOne(id);
        Object.assign(parish,updateParishDto)
        return await this.parroquishRepository.save(parish);
    }

    async delete(id:number){
        const parish = await this.findOne(id);
        parish.active = false;
        return await this.parroquishRepository.save(parish);
    }
}
