import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Country } from 'src/country/entities/country.entity';
import { City } from 'src/country/entities/city.entity';
import { Parroquish } from './entities/parroquish.entity';


import { CountryService } from './country.service';
import { CityService} from './city/city.service/city.service';

import { CountryController } from './country.controller';
import { CityController } from './controllers/city/city.controller';
import { ParishService } from './parish/parish.service';
import { ParishController } from './controllers/parish.controller';


@Module({
 // imports:[CountryRepository],
  imports: [
    TypeOrmModule.forFeature([Country,City,Parroquish]), // ← IMPORTANTE: Registra el Repository
  ],
  controllers: [CountryController, CityController, ParishController],
  providers: [CountryService, CityService, ParishService],
})
export class CountryModule {}
