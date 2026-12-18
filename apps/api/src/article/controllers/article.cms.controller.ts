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
  articleFilterSchema,
  createArticleSchema,
  replaceArticleCategoriesSchema,
  updateArticleSchema,
  type ArticleFilterRequest,
  type ArticleResponse,
  type CreateArticleRequest,
  type HttpResponse,
  type PaginatedResponse,
  type ReplaceArticleCategoriesRequest,
  type UpdateArticleRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { ArticleService } from '../services/article.service.js';

@Controller('cms/articles')
export class ArticleCmsController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getArticles(
    @CurrentActor() actor: Actor,
    @Query({ schema: articleFilterSchema }) articleFilterRequest: ArticleFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<ArticleResponse>>> {
    const articlePage = await this.articleService.findAll(actor, articleFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Articles retrieved', data: articlePage };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createArticle(
    @CurrentActor() actor: Actor,
    @Body({ schema: createArticleSchema }) createArticleRequest: CreateArticleRequest,
  ): Promise<HttpResponse<ArticleResponse>> {
    const article = await this.articleService.create(actor, createArticleRequest);

    return { statusCode: HttpStatus.CREATED, message: 'Article created', data: article };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getArticle(
    @Param('id') articleId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<ArticleResponse>> {
    const article = await this.articleService.findOne(articleId, actor);

    return { statusCode: HttpStatus.OK, message: 'Article retrieved', data: article };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateArticle(
    @Param('id') articleId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateArticleSchema }) updateArticleRequest: UpdateArticleRequest,
  ): Promise<HttpResponse<ArticleResponse>> {
    const article = await this.articleService.update(articleId, actor, updateArticleRequest);

    return { statusCode: HttpStatus.OK, message: 'Article updated', data: article };
  }

  @Put(':id/categories')
  @UseGuards(JwtAuthGuard)
  async replaceArticleCategories(
    @Param('id') articleId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: replaceArticleCategoriesSchema })
    replaceArticleCategoriesRequest: ReplaceArticleCategoriesRequest,
  ): Promise<HttpResponse<ArticleResponse>> {
    const article = await this.articleService.replaceCategories(
      articleId,
      actor,
      replaceArticleCategoriesRequest,
    );

    return { statusCode: HttpStatus.OK, message: 'Article categories replaced', data: article };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteArticle(
    @Param('id') articleId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.articleService.remove(articleId, actor);

    return { statusCode: HttpStatus.OK, message: 'Article deleted' };
  }
}
