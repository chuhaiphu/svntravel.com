import {
  Body,
  Controller,
  Delete,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  createTourCategorySchema,
  updateTourCategorySchema,
  type CreateTourCategoryRequest,
  type HttpResponse,
  type TourCategoryResponse,
  type UpdateTourCategoryRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { TourCategoryService } from '../services/tour-category.service.js';

@Controller('cms/tour-categories')
export class TourCategoryCmsController {
  constructor(private readonly tourCategoryService: TourCategoryService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createTourCategory(
    @CurrentActor() actor: Actor,
    @Body({ schema: createTourCategorySchema })
    createTourCategoryRequest: CreateTourCategoryRequest,
  ): Promise<HttpResponse<TourCategoryResponse>> {
    const tourCategory = await this.tourCategoryService.create(
      actor,
      createTourCategoryRequest,
    );

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Tour category created',
      data: tourCategory,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateTourCategory(
    @Param('id') tourCategoryId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateTourCategorySchema })
    updateTourCategoryRequest: UpdateTourCategoryRequest,
  ): Promise<HttpResponse<TourCategoryResponse>> {
    const tourCategory = await this.tourCategoryService.update(
      tourCategoryId,
      actor,
      updateTourCategoryRequest,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Tour category updated',
      data: tourCategory,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteTourCategory(
    @Param('id') tourCategoryId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.tourCategoryService.remove(tourCategoryId, actor);

    return { statusCode: HttpStatus.OK, message: 'Tour category deleted' };
  }
}
