import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Req } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Property } from './entities/property.entity';

@Controller('properties')
@UseGuards(JwtAuthGuard) // Proteger todas las rutas, si quiero solo una, ponerla en el metodo del controlador
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  create(@Body() createPropertyDto: CreatePropertyDto, @Req() req:any) { //Sacar user id del request del usuario autenticado
    const userId = req.user.id;
    return this.propertiesService.create(createPropertyDto,userId);
  }

  @Get()
  async findAll():Promise<Property[]>{
    return await this.propertiesService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id',ParseIntPipe) id: number) {
    return await this.propertiesService.findOne(id);
  }

  @Get('with-relations')
  async findWithRelations() {
    //return "Hola";
    return await this.propertiesService.findOneWithRelations();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePropertyDto: UpdatePropertyDto) {
    return this.propertiesService.update(+id, updatePropertyDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.propertiesService.remove(+id);
  }
}
