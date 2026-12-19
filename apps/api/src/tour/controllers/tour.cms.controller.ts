import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  createTourSchema,
  replaceTourCategoriesSchema,
  tourFilterSchema,
  updateTourSchema,
  type CreateTourRequest,
  type HttpResponse,
  type PaginatedResponse,
  type ReplaceTourCategoriesRequest,
  type TourFilterRequest,
  type TourResponse,
  type UpdateTourRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { TourService } from '../services/tour.service.js';

@Controller('cms/tours')
export class TourCmsController {
  constructor(private readonly tourService: TourService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getTours(
    @CurrentActor() actor: Actor,
    @Query({ schema: tourFilterSchema }) tourFilterRequest: TourFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<TourResponse>>> {
    const tourPage = await this.tourService.findAll(actor, tourFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Tours retrieved', data: tourPage };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createTour(
    @CurrentActor() actor: Actor,
    @Body({ schema: createTourSchema }) createTourRequest: CreateTourRequest,
  ): Promise<HttpResponse<TourResponse>> {
    const tour = await this.tourService.create(actor, createTourRequest);

    return { statusCode: HttpStatus.CREATED, message: 'Tour created', data: tour };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getTour(
    @Param('id') tourId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<TourResponse>> {
    const tour = await this.tourService.findOne(tourId, actor);

    return { statusCode: HttpStatus.OK, message: 'Tour retrieved', data: tour };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateTour(
    @Param('id') tourId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateTourSchema }) updateTourRequest: UpdateTourRequest,
  ): Promise<HttpResponse<TourResponse>> {
    const tour = await this.tourService.update(tourId, actor, updateTourRequest);

    return { statusCode: HttpStatus.OK, message: 'Tour updated', data: tour };
  }

  @Put(':id/categories')
  @UseGuards(JwtAuthGuard)
  async replaceTourCategories(
    @Param('id') tourId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: replaceTourCategoriesSchema })
    replaceTourCategoriesRequest: ReplaceTourCategoriesRequest,
  ): Promise<HttpResponse<TourResponse>> {
    const tour = await this.tourService.replaceCategories(
      tourId,
      actor,
      replaceTourCategoriesRequest,
    );

    return { statusCode: HttpStatus.OK, message: 'Tour categories replaced', data: tour };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteTour(
    @Param('id') tourId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.tourService.remove(tourId, actor);

    return { statusCode: HttpStatus.OK, message: 'Tour deleted' };
  }
}
