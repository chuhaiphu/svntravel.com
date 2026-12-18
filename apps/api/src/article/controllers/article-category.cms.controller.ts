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
  createArticleCategorySchema,
  updateArticleCategorySchema,
  type ArticleCategoryResponse,
  type CreateArticleCategoryRequest,
  type HttpResponse,
  type UpdateArticleCategoryRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { ArticleCategoryService } from '../services/article-category.service.js';

@Controller('cms/article-categories')
export class ArticleCategoryCmsController {
  constructor(private readonly articleCategoryService: ArticleCategoryService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createArticleCategory(
    @CurrentActor() actor: Actor,
    @Body({ schema: createArticleCategorySchema })
    createArticleCategoryRequest: CreateArticleCategoryRequest,
  ): Promise<HttpResponse<ArticleCategoryResponse>> {
    const articleCategory = await this.articleCategoryService.create(
      actor,
      createArticleCategoryRequest,
    );

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Article category created',
      data: articleCategory,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateArticleCategory(
    @Param('id') articleCategoryId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateArticleCategorySchema })
    updateArticleCategoryRequest: UpdateArticleCategoryRequest,
  ): Promise<HttpResponse<ArticleCategoryResponse>> {
    const articleCategory = await this.articleCategoryService.update(
      articleCategoryId,
      actor,
      updateArticleCategoryRequest,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Article category updated',
      data: articleCategory,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteArticleCategory(
    @Param('id') articleCategoryId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.articleCategoryService.remove(articleCategoryId, actor);

    return { statusCode: HttpStatus.OK, message: 'Article category deleted' };
  }
}
