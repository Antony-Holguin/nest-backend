import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseIntPipe, Put } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CountryService } from './country.service';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateCountryDto } from './dto/update-country.dto';

@Controller('countries')
@UseGuards(JwtAuthGuard) // Proteger todas las rutas, si quiero solo una, ponerla en el metodo del controlador
export class CountryController {
  constructor(private readonly countryService: CountryService) { }

  @Post()
  async create(@Body() createCountryDto: CreateCountryDto, @Request() req: any) {
    //console.log(createCountryDto,req.user.id)
    //return;
    const userId = req.user.id;
    return await this.countryService.create(createCountryDto, userId);
  }

  @Get('tree')
  async getTree() {
    return await this.countryService.findAllTree();
  }

  @Get()
  async findAll() {
    return await this.countryService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.countryService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateCountryDto: UpdateCountryDto) {
    return await this.countryService.update(+id, updateCountryDto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {

    return await this.countryService.remove(+id);
  }

  @Put(':id/toggleStatus')
  async toggleStatus(@Param('id', ParseIntPipe) id: number) {
    //Buscar country
    return await this.countryService.toggleStatus(id);

  }
}
