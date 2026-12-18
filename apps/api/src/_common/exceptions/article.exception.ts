import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorDetail } from '@svntravel/contract';

export class ArticleNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'ARTICLE_NOT_FOUND',
        message: 'Article not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class ArticleSlugTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'ARTICLE_SLUG_TAKEN',
        message: 'An article with this slug already exists',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class ArticleCategoryNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'ARTICLE_CATEGORY_NOT_FOUND',
        message: 'Article category not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class ArticleCategorySlugTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'ARTICLE_CATEGORY_SLUG_TAKEN',
        message: 'An article category with this slug already exists',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class ArticleCategoryCycleException extends HttpException {
  constructor() {
    super(
      {
        error: 'ARTICLE_CATEGORY_CYCLE',
        message: 'An article category cannot be moved under its own descendant',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class ArticleCategoryHasChildrenException extends HttpException {
  constructor(errorDetail: ErrorDetail) {
    super(
      {
        error: 'ARTICLE_CATEGORY_HAS_CHILDREN',
        message: 'Article category still has sub-categories',
        statusCode: HttpStatus.CONFLICT,
        errorDetail,
      },
      HttpStatus.CONFLICT,
    );
  }
}
