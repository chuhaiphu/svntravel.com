import { Controller, Get, HttpStatus, Param, Query } from '@nestjs/common';
import {
  publicPageFilterSchema,
  type HttpResponse,
  type PagePublicResponse,
  type PaginatedResponse,
  type PublicPageFilterRequest,
} from '@svntravel/contract';

import { PageService } from './page.service.js';

@Controller('pages')
export class PageController {
  constructor(private readonly pageService: PageService) {}

  @Get()
  async getPages(
    @Query({ schema: publicPageFilterSchema })
    publicPageFilterRequest: PublicPageFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<PagePublicResponse>>> {
    const pagePage = await this.pageService.findPublicList(publicPageFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Pages retrieved', data: pagePage };
  }

  @Get(':slug')
  async getPage(@Param('slug') slug: string): Promise<HttpResponse<PagePublicResponse>> {
    const page = await this.pageService.findPublicDetailBySlug(slug);

    return { statusCode: HttpStatus.OK, message: 'Page retrieved', data: page };
  }
}
