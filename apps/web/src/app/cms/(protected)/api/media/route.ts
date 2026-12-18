import type { PaginatedResponse } from '@svntravel/contract';
import { unstable_rethrow } from 'next/navigation';
import type { NextRequest } from 'next/server';

import { getMediaListApiPrivate } from '@/apis/media-apis';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { ApiError } from '@/utils/class/api-error';

export async function GET(request: NextRequest) {
  try {
    const page = Number(request.nextUrl.searchParams.get('page')) || undefined;
    const limit = Number(request.nextUrl.searchParams.get('limit')) || undefined;
    const search = request.nextUrl.searchParams.get('search') ?? undefined;

    const mediaPageResponse = await getMediaListApiPrivate({ page, limit, search });
    if (!mediaPageResponse.data)
      return Response.json(
        { error: mediaPageResponse.error },
        { status: mediaPageResponse.statusCode },
      );

    const mediaPickerItemList: MediaPickerItem[] = mediaPageResponse.data.items.map(
      (media) => ({
        id: media.id,
        name: media.name,
        title: media.title,
        url: media.url,
      }),
    );
    const mediaPickerPage: PaginatedResponse<MediaPickerItem> = {
      items: mediaPickerItemList,
      meta: mediaPageResponse.data.meta,
    };

    return Response.json(mediaPickerPage);
  } catch (error) {
    unstable_rethrow(error);
    const errorCode = error instanceof ApiError ? error.code : undefined;
    return Response.json({ error: errorCode }, { status: 500 });
  }
}
