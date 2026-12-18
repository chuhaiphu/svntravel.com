import { Controller, Get, HttpStatus, UseGuards } from '@nestjs/common';
import type { HttpResponse, PermissionGroupResponse } from '@svntravel/contract';

import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { PermissionService } from './permission.service.js';

@Controller('cms/permissions')
export class PermissionCmsController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getPermissions(): Promise<HttpResponse<PermissionGroupResponse[]>> {
    const permissionGroupList = await this.permissionService.findAll();

    return {
      statusCode: HttpStatus.OK,
      message: 'Permissions retrieved',
      data: permissionGroupList,
    };
  }
}
