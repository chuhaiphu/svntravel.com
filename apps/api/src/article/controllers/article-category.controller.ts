import { Controller, Get, HttpStatus, Param, Query } from '@nestjs/common';
import {
  articleKindQuerySchema,
  type ArticleCategoryResponse,
  type ArticleKindQueryRequest,
  type HttpResponse,
} from '@svntravel/contract';

import { ArticleCategoryService } from '../services/article-category.service.js';

@Controller('article-categories')
export class ArticleCategoryController {
  constructor(private readonly articleCategoryService: ArticleCategoryService) {}

  @Get()
  async getArticleCategories(
    @Query({ schema: articleKindQuerySchema }) articleKindQueryRequest: ArticleKindQueryRequest,
  ): Promise<HttpResponse<ArticleCategoryResponse[]>> {
    const articleCategoryList = await this.articleCategoryService.findPublicList(
      articleKindQueryRequest.kind,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Article categories retrieved',
      data: articleCategoryList,
    };
  }

  @Get(':slug')
  async getArticleCategory(
    @Param('slug') slug: string,
    @Query({ schema: articleKindQuerySchema }) articleKindQueryRequest: ArticleKindQueryRequest,
  ): Promise<HttpResponse<ArticleCategoryResponse>> {
    const articleCategory = await this.articleCategoryService.findPublicDetailBySlug(
      articleKindQueryRequest.kind,
      slug,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Article category retrieved',
      data: articleCategory,
    };
  }
}
