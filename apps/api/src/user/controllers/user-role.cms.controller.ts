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
  createUserRoleSchema,
  updateUserRoleSchema,
  type CreateUserRoleRequest,
  type HttpResponse,
  type UpdateUserRoleRequest,
  type UserRoleResponse,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { UserRoleService } from '../services/user-role.service.js';

@Controller('cms/user-roles')
export class UserRoleCmsController {
  constructor(private readonly userRoleService: UserRoleService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getUserRoles(@CurrentActor() actor: Actor): Promise<HttpResponse<UserRoleResponse[]>> {
    const userRoleList = await this.userRoleService.findAll(actor);

    return { statusCode: HttpStatus.OK, message: 'User roles retrieved', data: userRoleList };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createUserRole(
    @CurrentActor() actor: Actor,
    @Body({ schema: createUserRoleSchema }) createUserRoleRequest: CreateUserRoleRequest,
  ): Promise<HttpResponse<UserRoleResponse>> {
    const userRole = await this.userRoleService.create(actor, createUserRoleRequest);

    return { statusCode: HttpStatus.CREATED, message: 'User role created', data: userRole };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateUserRole(
    @Param('id') userRoleId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateUserRoleSchema }) updateUserRoleRequest: UpdateUserRoleRequest,
  ): Promise<HttpResponse<UserRoleResponse>> {
    const userRole = await this.userRoleService.update(
      userRoleId,
      actor,
      updateUserRoleRequest,
    );

    return { statusCode: HttpStatus.OK, message: 'User role updated', data: userRole };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteUserRole(
    @Param('id') userRoleId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.userRoleService.remove(userRoleId, actor);

    return { statusCode: HttpStatus.OK, message: 'User role deleted' };
  }
}
