import { Module } from '@nestjs/common';
import { CountryService } from './country.service';
import { CountryController } from './country.controller';
import { Country } from 'src/country/entities/country.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
 // imports:[CountryRepository],
  imports: [
    TypeOrmModule.forFeature([Country]), // ← IMPORTANTE: Registra el Repository
  ],
  controllers: [CountryController],
  providers: [CountryService],
})
export class CountryModule {}
