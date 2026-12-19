import { Controller, Get, HttpStatus, Param } from '@nestjs/common';
import type { HttpResponse, TourCategoryResponse } from '@svntravel/contract';

import { TourCategoryService } from '../services/tour-category.service.js';

@Controller('tour-categories')
export class TourCategoryController {
  constructor(private readonly tourCategoryService: TourCategoryService) {}

  @Get()
  async getTourCategories(): Promise<HttpResponse<TourCategoryResponse[]>> {
    const tourCategoryList = await this.tourCategoryService.findPublicList();

    return {
      statusCode: HttpStatus.OK,
      message: 'Tour categories retrieved',
      data: tourCategoryList,
    };
  }

  @Get(':slug')
  async getTourCategory(
    @Param('slug') slug: string,
  ): Promise<HttpResponse<TourCategoryResponse>> {
    const tourCategory = await this.tourCategoryService.findPublicDetailBySlug(slug);

    return {
      statusCode: HttpStatus.OK,
      message: 'Tour category retrieved',
      data: tourCategory,
    };
  }
}
