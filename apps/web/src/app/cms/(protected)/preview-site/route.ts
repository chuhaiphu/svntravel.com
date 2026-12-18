import { SignJWT } from 'jose';
import { NextResponse } from 'next/server';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { DRAFT_MODE_ROUTE_PATH, DRAFT_MODE_TOKEN_TTL } from '@/constants/draft-mode-constants';

export async function GET() {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) return new Response(null, { status: 401 });

  const draftModeSecret = process.env.DRAFT_MODE_SECRET;
  if (!draftModeSecret) throw new Error('Missing DRAFT_MODE_SECRET env variable');
  const draftModeSecretKey = new TextEncoder().encode(draftModeSecret);

  const draftModeToken = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(DRAFT_MODE_TOKEN_TTL)
    .sign(draftModeSecretKey);

  const draftModeUrl = new URL(DRAFT_MODE_ROUTE_PATH, SITE_BASE_URL);
  draftModeUrl.searchParams.set('token', draftModeToken);

  return NextResponse.redirect(draftModeUrl);
}
