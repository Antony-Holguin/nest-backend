import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Put, Req, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('categories')
//Poner el authguard
@UseGuards(JwtAuthGuard) // Proteger todas las rutas, si quiero solo una, ponerla en el metodo del controlador
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto, @Req() req:any) {
    const userId = req.user.id;
    return this.categoriesService.create(createCategoryDto,userId);
  }

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id:number) {
    return this.categoriesService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id:number, @Body() updateCategoryDto: UpdateCategoryDto) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  remove(@Param('id',ParseIntPipe) id:number) {
   // return this.categoriesService.remove(+id);
  }
}
