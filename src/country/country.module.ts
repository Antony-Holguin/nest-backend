import { Module } from '@nestjs/common';
import { CountryService } from './country.service';
import { CountryController } from './country.controller';
import { Country } from 'src/country/entities/country.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CityController } from './controllers/city/city.controller';
import { City } from 'src/country/entities/city.entity';
import { CityService} from './city/city.service/city.service';

@Module({
 // imports:[CountryRepository],
  imports: [
    TypeOrmModule.forFeature([Country,City]), // ← IMPORTANTE: Registra el Repository
  ],
  controllers: [CountryController, CityController],
  providers: [CountryService, CityService],
})
export class CountryModule {}
