import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  publicTourFilterSchema,
  type HttpResponse,
  type PaginatedResponse,
  type PublicTourFilterRequest,
  type TourLikeResponse,
  type TourPublicResponse,
  type TourViewResponse,
  visitorIdField,
} from '@svntravel/contract';

import {
  TOUR_LIKE_THROTTLE,
  TOUR_VIEW_THROTTLE,
} from '#src/_common/constants/throttler.constant.js';
import { ClientIp } from '#src/_common/decorators/client-ip.decorator.js';
import { VisitorId } from '#src/_common/decorators/visitor-id.decorator.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { TourService } from '../services/tour.service.js';

@Controller('tours')
export class TourController {
  constructor(private readonly tourService: TourService) {}

  @Get()
  async getTours(
    @Query({ schema: publicTourFilterSchema })
    publicTourFilterRequest: PublicTourFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<TourPublicResponse>>> {
    const tourPage = await this.tourService.findPublicList(publicTourFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Tours retrieved', data: tourPage };
  }

  @Post(':id/view')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: TOUR_VIEW_THROTTLE })
  async registerTourView(
    @Param('id') tourId: string,
    @ClientIp() ipAddress: string,
  ): Promise<HttpResponse<TourViewResponse>> {
    const tourView = await this.tourService.registerView(tourId, ipAddress);

    return { statusCode: HttpStatus.OK, message: 'Tour view registered', data: tourView };
  }

  @Get(':id/like')
  async getTourLike(
    @Param('id') tourId: string,
    @VisitorId({ schema: visitorIdField }) visitorId: string,
  ): Promise<HttpResponse<TourLikeResponse>> {
    const tourLike = await this.tourService.findLike(tourId, visitorId);

    return { statusCode: HttpStatus.OK, message: 'Tour like retrieved', data: tourLike };
  }

  @Put(':id/like')
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: TOUR_LIKE_THROTTLE })
  async likeTour(
    @Param('id') tourId: string,
    @VisitorId({ schema: visitorIdField }) visitorId: string,
  ): Promise<HttpResponse<TourLikeResponse>> {
    const tourLike = await this.tourService.like(tourId, visitorId);

    return { statusCode: HttpStatus.OK, message: 'Tour liked', data: tourLike };
  }

  @Delete(':id/like')
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: TOUR_LIKE_THROTTLE })
  async unlikeTour(
    @Param('id') tourId: string,
    @VisitorId({ schema: visitorIdField }) visitorId: string,
  ): Promise<HttpResponse<TourLikeResponse>> {
    const tourLike = await this.tourService.unlike(tourId, visitorId);

    return { statusCode: HttpStatus.OK, message: 'Tour unliked', data: tourLike };
  }

  @Get(':slug')
  async getTour(@Param('slug') slug: string): Promise<HttpResponse<TourPublicResponse>> {
    const tour = await this.tourService.findPublicDetailBySlug(slug);

    return { statusCode: HttpStatus.OK, message: 'Tour retrieved', data: tour };
  }
}
