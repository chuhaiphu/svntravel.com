import type { PaginatedResponse } from '@svntravel/contract';
import type { NextRequest } from 'next/server';

import { getToursApiPublic } from '@/apis/tour-apis';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import type { TourListItem } from '@/interfaces/tour-interfaces';
import { generateTourListItem } from '@/utils/generator/generate-tour-list-item';
import { parseProvinceList } from '@/utils/parser/parse-province-list';

export async function GET(request: NextRequest) {
  const tourCategoryId = request.nextUrl.searchParams.get('tourCategoryId') ?? undefined;
  const provinceList = parseProvinceList(request.nextUrl.searchParams.getAll('provinces'));
  const page = Number(request.nextUrl.searchParams.get('page')) || undefined;

  try {
    const toursResponse = await getToursApiPublic({
      tourCategoryId,
      provinces: provinceList,
      page,
      limit: LOAD_MORE_PAGE_SIZE,
    });
    if (!toursResponse.data) return new Response(null, { status: 502 });

    const tourListPage: PaginatedResponse<TourListItem> = {
      items: toursResponse.data.items.map(generateTourListItem),
      meta: toursResponse.data.meta,
    };

    return Response.json(tourListPage);
  } catch {
    return new Response(null, { status: 502 });
  }
}
