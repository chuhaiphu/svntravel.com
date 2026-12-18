import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  createMenuSchema,
  updateMenuSchema,
  type CreateMenuRequest,
  type HttpResponse,
  type MenuResponse,
  type UpdateMenuRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { MenuService } from './menu.service.js';

@Controller('cms/menus')
export class MenuCmsController {
  constructor(private readonly menuService: MenuService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createMenu(
    @CurrentActor() actor: Actor,
    @Body({ schema: createMenuSchema }) createMenuRequest: CreateMenuRequest,
  ): Promise<HttpResponse<MenuResponse>> {
    const menu = await this.menuService.create(actor, createMenuRequest);

    return { statusCode: HttpStatus.CREATED, message: 'Menu created', data: menu };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getMenu(
    @Param('id') menuId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<MenuResponse>> {
    const menu = await this.menuService.findOne(menuId, actor);

    return { statusCode: HttpStatus.OK, message: 'Menu retrieved', data: menu };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateMenu(
    @Param('id') menuId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateMenuSchema }) updateMenuRequest: UpdateMenuRequest,
  ): Promise<HttpResponse<MenuResponse>> {
    const menu = await this.menuService.update(menuId, actor, updateMenuRequest);

    return { statusCode: HttpStatus.OK, message: 'Menu updated', data: menu };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteMenu(
    @Param('id') menuId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.menuService.remove(menuId, actor);

    return { statusCode: HttpStatus.OK, message: 'Menu deleted' };
  }
}
