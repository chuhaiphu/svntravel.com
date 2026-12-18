import { jwtVerify } from 'jose';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const draftModeToken = request.nextUrl.searchParams.get('token') ?? '';

  const draftModeSecret = process.env.DRAFT_MODE_SECRET;
  if (!draftModeSecret) throw new Error('Missing DRAFT_MODE_SECRET env variable');
  const draftModeSecretKey = new TextEncoder().encode(draftModeSecret);

  try {
    await jwtVerify(draftModeToken, draftModeSecretKey, { algorithms: ['HS256'] });
  } catch {
    return new Response('Invalid token', { status: 401 });
  }

  const draft = await draftMode();
  draft.enable();

  redirect('/');
}
