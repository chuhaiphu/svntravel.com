import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorDetail } from '@svntravel/contract';

export class TourNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_NOT_FOUND',
        message: 'Tour not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class TourSlugTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_SLUG_TAKEN',
        message: 'A tour with this slug already exists',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class TourDiscountPriceInvalidException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_DISCOUNT_PRICE_INVALID',
        message: 'Discount price must be lower than the adult price',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class TourNotBookableException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_NOT_BOOKABLE',
        message: 'Only a public tour with an adult price can be booked',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class TourCategoryNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_CATEGORY_NOT_FOUND',
        message: 'Tour category not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class TourCategorySlugTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_CATEGORY_SLUG_TAKEN',
        message: 'A tour category with this slug already exists',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class TourCategoryCycleException extends HttpException {
  constructor() {
    super(
      {
        error: 'TOUR_CATEGORY_CYCLE',
        message: 'A tour category cannot be moved under its own descendant',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class TourCategoryHasChildrenException extends HttpException {
  constructor(errorDetail: ErrorDetail) {
    super(
      {
        error: 'TOUR_CATEGORY_HAS_CHILDREN',
        message: 'Tour category still has sub-categories',
        statusCode: HttpStatus.CONFLICT,
        errorDetail,
      },
      HttpStatus.CONFLICT,
    );
  }
}
