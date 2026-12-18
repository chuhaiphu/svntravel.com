import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  createPageSchema,
  pageFilterSchema,
  updatePageSchema,
  type CreatePageRequest,
  type HttpResponse,
  type PageFilterRequest,
  type PageResponse,
  type PaginatedResponse,
  type UpdatePageRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { PageService } from './page.service.js';

@Controller('cms/pages')
export class PageCmsController {
  constructor(private readonly pageService: PageService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getPages(
    @CurrentActor() actor: Actor,
    @Query({ schema: pageFilterSchema }) pageFilterRequest: PageFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<PageResponse>>> {
    const pagePage = await this.pageService.findAll(actor, pageFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Pages retrieved', data: pagePage };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createPage(
    @CurrentActor() actor: Actor,
    @Body({ schema: createPageSchema }) createPageRequest: CreatePageRequest,
  ): Promise<HttpResponse<PageResponse>> {
    const page = await this.pageService.create(actor, createPageRequest);

    return { statusCode: HttpStatus.CREATED, message: 'Page created', data: page };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getPage(
    @Param('id') pageId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<PageResponse>> {
    const page = await this.pageService.findOne(pageId, actor);

    return { statusCode: HttpStatus.OK, message: 'Page retrieved', data: page };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updatePage(
    @Param('id') pageId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updatePageSchema }) updatePageRequest: UpdatePageRequest,
  ): Promise<HttpResponse<PageResponse>> {
    const page = await this.pageService.update(pageId, actor, updatePageRequest);

    return { statusCode: HttpStatus.OK, message: 'Page updated', data: page };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deletePage(
    @Param('id') pageId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.pageService.remove(pageId, actor);

    return { statusCode: HttpStatus.OK, message: 'Page deleted' };
  }
}
