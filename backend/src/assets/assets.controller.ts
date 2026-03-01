import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/prisma.enums';

@ApiTags('assets')
@Controller('assets')
@Roles(UserRole.ADMIN, UserRole.BIOMEDICAL_MANAGER, UserRole.TECHNICIAN, UserRole.PROVIDER)
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear activo' })
  create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetsService.create(createAssetDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar activos' })
  findAll(
    @Query('status') status?: string,
    @Query('location') location?: string,
    @Query('department') department?: string,
    @Query('riskClass') riskClass?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.assetsService.findAll({ status, location, department, riskClass, category, search });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de activo' })
  findOne(@Param('id') id: string) {
    return this.assetsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar activo' })
  update(@Param('id') id: string, @Body() updateAssetDto: UpdateAssetDto) {
    return this.assetsService.update(id, updateAssetDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar activo' })
  remove(@Param('id') id: string) {
    return this.assetsService.remove(id);
  }
}
