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
  articleKindQuerySchema,
  publicArticleFilterSchema,
  type ArticleKindQueryRequest,
  type ArticleLikeResponse,
  type ArticlePublicResponse,
  type ArticleViewResponse,
  type HttpResponse,
  type PaginatedResponse,
  type PublicArticleFilterRequest,
  visitorIdField,
} from '@svntravel/contract';

import {
  ARTICLE_LIKE_THROTTLE,
  ARTICLE_VIEW_THROTTLE,
} from '#src/_common/constants/throttler.constant.js';
import { ClientIp } from '#src/_common/decorators/client-ip.decorator.js';
import { VisitorId } from '#src/_common/decorators/visitor-id.decorator.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { ArticleService } from '../services/article.service.js';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  async getArticles(
    @Query({ schema: publicArticleFilterSchema })
    publicArticleFilterRequest: PublicArticleFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<ArticlePublicResponse>>> {
    const articlePage = await this.articleService.findPublicList(publicArticleFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Articles retrieved', data: articlePage };
  }

  @Post(':id/view')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: ARTICLE_VIEW_THROTTLE })
  async registerArticleView(
    @Param('id') articleId: string,
    @ClientIp() ipAddress: string,
  ): Promise<HttpResponse<ArticleViewResponse>> {
    const articleView = await this.articleService.registerView(articleId, ipAddress);

    return { statusCode: HttpStatus.OK, message: 'Article view registered', data: articleView };
  }

  @Get(':id/like')
  async getArticleLike(
    @Param('id') articleId: string,
    @VisitorId({ schema: visitorIdField }) visitorId: string,
  ): Promise<HttpResponse<ArticleLikeResponse>> {
    const articleLike = await this.articleService.findLike(articleId, visitorId);

    return { statusCode: HttpStatus.OK, message: 'Article like retrieved', data: articleLike };
  }

  @Put(':id/like')
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: ARTICLE_LIKE_THROTTLE })
  async likeArticle(
    @Param('id') articleId: string,
    @VisitorId({ schema: visitorIdField }) visitorId: string,
  ): Promise<HttpResponse<ArticleLikeResponse>> {
    const articleLike = await this.articleService.like(articleId, visitorId);

    return { statusCode: HttpStatus.OK, message: 'Article liked', data: articleLike };
  }

  @Delete(':id/like')
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: ARTICLE_LIKE_THROTTLE })
  async unlikeArticle(
    @Param('id') articleId: string,
    @VisitorId({ schema: visitorIdField }) visitorId: string,
  ): Promise<HttpResponse<ArticleLikeResponse>> {
    const articleLike = await this.articleService.unlike(articleId, visitorId);

    return { statusCode: HttpStatus.OK, message: 'Article unliked', data: articleLike };
  }

  @Get(':slug')
  async getArticle(
    @Param('slug') slug: string,
    @Query({ schema: articleKindQuerySchema }) articleKindQueryRequest: ArticleKindQueryRequest,
  ): Promise<HttpResponse<ArticlePublicResponse>> {
    const article = await this.articleService.findPublicDetailBySlug(
      articleKindQueryRequest.kind,
      slug,
    );

    return { statusCode: HttpStatus.OK, message: 'Article retrieved', data: article };
  }
}
