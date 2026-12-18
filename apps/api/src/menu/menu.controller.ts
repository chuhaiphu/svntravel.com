import { Controller, Get, HttpStatus } from '@nestjs/common';
import type { HttpResponse, MenuTreeResponse } from '@svntravel/contract';

import { MenuService } from './menu.service.js';

@Controller('menus')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get()
  async getMenuTree(): Promise<HttpResponse<MenuTreeResponse[]>> {
    const menuTreeList = await this.menuService.findPublicTree();

    return { statusCode: HttpStatus.OK, message: 'Menu tree retrieved', data: menuTreeList };
  }
}
