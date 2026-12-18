import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  assignUserRoleSchema,
  changeUserEmailSchema,
  createUserSchema,
  resetUserPasswordSchema,
  updateUserProfileSchema,
  userFilterSchema,
  type AssignUserRoleRequest,
  type ChangeUserEmailRequest,
  type CreateUserRequest,
  type HttpResponse,
  type PaginatedResponse,
  type ResetUserPasswordRequest,
  type UpdateUserProfileRequest,
  type UserFilterRequest,
  type UserResponse,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { UserService } from '../services/user.service.js';

@Controller('cms/users')
export class UserCmsController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getUsers(
    @CurrentActor() actor: Actor,
    @Query({ schema: userFilterSchema }) userFilterRequest: UserFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<UserResponse>>> {
    const userPage = await this.userService.findAll(actor, userFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Users retrieved', data: userPage };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createUser(
    @CurrentActor() actor: Actor,
    @Body({ schema: createUserSchema }) createUserRequest: CreateUserRequest,
  ): Promise<HttpResponse<UserResponse>> {
    const user = await this.userService.create(actor, createUserRequest);

    return { statusCode: HttpStatus.CREATED, message: 'User created', data: user };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getUser(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<UserResponse>> {
    const user = await this.userService.findOne(userId, actor);

    return { statusCode: HttpStatus.OK, message: 'User retrieved', data: user };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateUser(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateUserProfileSchema })
    updateUserProfileRequest: UpdateUserProfileRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.update(userId, actor, updateUserProfileRequest);

    return { statusCode: HttpStatus.OK, message: 'User updated' };
  }

  @Put(':id/role')
  @UseGuards(JwtAuthGuard)
  async assignUserRole(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: assignUserRoleSchema }) assignUserRoleRequest: AssignUserRoleRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.assignUserRole(userId, actor, assignUserRoleRequest);

    return { statusCode: HttpStatus.OK, message: 'User role assigned' };
  }

  @Post(':id/change-email')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async changeUserEmail(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: changeUserEmailSchema }) changeUserEmailRequest: ChangeUserEmailRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.changeEmail(userId, actor, changeUserEmailRequest);

    return { statusCode: HttpStatus.OK, message: 'User email changed' };
  }

  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async resetUserPassword(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: resetUserPasswordSchema })
    resetUserPasswordRequest: ResetUserPasswordRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.resetPassword(userId, actor, resetUserPasswordRequest);

    return { statusCode: HttpStatus.OK, message: 'User password reset' };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteUser(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.remove(userId, actor);

    return { statusCode: HttpStatus.OK, message: 'User deleted' };
  }

  @Post(':id/disable')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async disableUser(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.disable(userId, actor);

    return { statusCode: HttpStatus.OK, message: 'User disabled' };
  }

  @Post(':id/enable')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async enableUser(
    @Param('id') userId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.userService.enable(userId, actor);

    return { statusCode: HttpStatus.OK, message: 'User enabled' };
  }
}
