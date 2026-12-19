import type { HttpResponse, RefreshTokenResponse } from '@svntravel/contract';
import { decodeJwt } from 'jose';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { operatorRefreshAccessTokenApi } from '@/apis/proxy-only/operator-auth-apis';
import { userRefreshAccessTokenApi } from '@/apis/proxy-only/user-auth-apis';
import { CMS_HOST, OPERATOR_HOST } from '@/constants/app-constants';
import {
  ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS,
  ACCESS_TOKEN_COOKIE_NAME,
  ACCESS_TOKEN_EXPIRY_SKEW_MS,
  CMS_PUBLIC_PATH_SET,
  CREDENTIAL_REJECTED_PARAM,
  OPERATOR_PUBLIC_PATH_SET,
  REFRESH_TOKEN_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from '@/constants/auth-constants';
import { isPathUnderPrefix } from '@/utils/predicate/is-path-under-prefix';

// The folder of the dashboard hosts, written as a path prefix: app/cms/.
const CMS_PATH_PREFIX = '/cms';

// - `refreshed` (200): attach the new `atk` cookie and proceed as authenticated.
// - `rejected` (401): `rtk` is expired or revoked → purge `atk` and `rtk` cookies.
// - `failed` (any other status, or no answer): the session was not ended → keep cookies.
type RefreshResult =
  { kind: 'refreshed'; accessToken: string } | { kind: 'rejected' } | { kind: 'failed' };

type SessionResult = {
  isAuthenticated: boolean;
  newAccessToken: string | null;
  shouldClearSessionCookies: boolean;
};

export async function proxy(request: NextRequest) {
  // host output (string), the request's `Host` header:
  // - "cms.svntravel.com"     <- from https://cms.svntravel.com/topics
  // - "cms-sup.svntravel.com" <- from https://cms-sup.svntravel.com/login
  // - "svntravel.com"         <- from https://svntravel.com/blogs
  // - "cms.localhost:3000"    <- from http://cms.localhost:3000/topics
  const host = request.headers.get('host') ?? '';

  if (host === OPERATOR_HOST) return handleOperatorRequest(request);
  if (host === CMS_HOST) return handleCmsRequest(request);
  return handleLandingRequest(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|images/|favicon.ico|icon.png|robots.txt|sitemap.xml).*)',
  ],
};

// "cms.svntravel.com/topics" renders app/cms/(protected)/topics/page.tsx.
async function handleCmsRequest(request: NextRequest): Promise<NextResponse> {
  const session = await refreshSession(request, userRefreshAccessTokenApi);

  // redirectPath output:
  // - "/login" <- from pathname: "/topics", signed out
  // - "/"      <- from pathname: "/login", signed in
  // - null     <- from pathname: "/topics", signed in
  const redirectPath = generateRedirectPath(
    request.nextUrl.pathname,
    session.isAuthenticated,
    CMS_PUBLIC_PATH_SET,
  );

  // redirect, or rewrite into app/cms/.
  let response: NextResponse;
  if (redirectPath) {
    const redirectUrl = generateRedirectUrl(redirectPath, request);
    response = NextResponse.redirect(redirectUrl);
  } else {
    response = rewriteWithPathPrefix(request, CMS_PATH_PREFIX, request.headers);
  }

  // Every response of the dashboard host stays out of search results.
  response.headers.set('X-Robots-Tag', 'noindex');

  // write the session cookies on the response.
  writeSessionCookies(response, session);
  return response;
}

// "cms-sup.svntravel.com/login" renders app/cms/(auth)/login/page.tsx.
async function handleOperatorRequest(request: NextRequest): Promise<NextResponse> {
  const session = await refreshSession(request, operatorRefreshAccessTokenApi);

  const redirectPath = generateRedirectPath(
    request.nextUrl.pathname,
    session.isAuthenticated,
    OPERATOR_PUBLIC_PATH_SET,
  );

  let response: NextResponse;
  if (redirectPath) {
    const redirectUrl = generateRedirectUrl(redirectPath, request);
    response = NextResponse.redirect(redirectUrl);
  } else {
    response = rewriteWithPathPrefix(request, CMS_PATH_PREFIX, request.headers);
  }

  response.headers.set('X-Robots-Tag', 'noindex');

  writeSessionCookies(response, session);
  return response;
}

// "svntravel.com/" renders app/(landing)/page.tsx.
function handleLandingRequest(request: NextRequest): NextResponse {
  // isValidPathPrefix output (boolean):
  // - true  <- from pathname: "/", "/cms-tips", a landing page slug
  // - false <- from pathname: "/cms", "/cms/topics"
  const isValidPathPrefix = !isPathUnderPrefix(request.nextUrl.pathname, CMS_PATH_PREFIX);
  if (!isValidPathPrefix) return new NextResponse(null, { status: 404 });

  return NextResponse.next({ request });
}

async function refreshSession(
  request: NextRequest,
  refreshAccessTokenApi: (refreshToken: string) => Promise<Response>,
): Promise<SessionResult> {
  // The API layer redirects to /login?invalid=1 when the backend rejects our credential
  // (e.g. the user/session no longer exists in database).
  // While in the access-token `exp` from cookie may still valid,
  // so the proxy would read it as "authenticated" and bounce /login back into the app,
  // thus create an infiniteloop forever.
  // So in the end, we need this flag as authoritative and purge the stale cookies.
  const isCredentialRejected = request.nextUrl.searchParams.has(CREDENTIAL_REJECTED_PARAM);

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

  // Validity is decided on `exp`, not cookie presence
  const atkExp = parseAccessTokenExp(accessToken);
  const isAccessTokenValid =
    accessToken !== undefined &&
    atkExp !== null &&
    atkExp * 1000 - Date.now() >= ACCESS_TOKEN_EXPIRY_SKEW_MS;

  // Only a 401 rejects the credential.
  // Any other failed refresh (403, 404, 5xx, no answer) stays authenticated with the cookies untouched,
  // and the page's own read shows that error in the error boundary, which can offer a retry.
  let refreshResult: RefreshResult | null = null;

  if (!isCredentialRejected && !isAccessTokenValid && refreshToken) {
    refreshResult = await refreshAccessToken(refreshToken, refreshAccessTokenApi);
  }

  const newAccessToken = refreshResult?.kind === 'refreshed' ? refreshResult.accessToken : null;
  const isRefreshFailed = refreshResult?.kind === 'failed';
  const shouldClearSessionCookies = isCredentialRejected || refreshResult?.kind === 'rejected';

  if (newAccessToken) {
    request.cookies.set(ACCESS_TOKEN_COOKIE_NAME, newAccessToken);
  } else if (shouldClearSessionCookies) {
    request.cookies.delete(ACCESS_TOKEN_COOKIE_NAME);
    request.cookies.delete(REFRESH_TOKEN_COOKIE_NAME);
  }

  const isAuthenticated =
    !isCredentialRejected && (isAccessTokenValid || newAccessToken !== null || isRefreshFailed);

  return { isAuthenticated, newAccessToken, shouldClearSessionCookies };
}

function writeSessionCookies(response: NextResponse, session: SessionResult): void {
  if (session.newAccessToken) {
    response.cookies.set(ACCESS_TOKEN_COOKIE_NAME, session.newAccessToken, {
      ...SESSION_COOKIE_OPTIONS,
      maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS,
    });
  } else if (session.shouldClearSessionCookies) {
    // Expire the cookies in the browser — this is what finally breaks the loop.
    response.cookies.delete({ name: ACCESS_TOKEN_COOKIE_NAME, ...SESSION_COOKIE_OPTIONS });
    response.cookies.delete({ name: REFRESH_TOKEN_COOKIE_NAME, ...SESSION_COOKIE_OPTIONS });
  }
}

async function refreshAccessToken(
  refreshToken: string,
  refreshAccessTokenApi: (refreshToken: string) => Promise<Response>,
): Promise<RefreshResult> {
  try {
    const refreshResponse = await refreshAccessTokenApi(refreshToken);
    if (refreshResponse.status === 401) return { kind: 'rejected' };
    if (!refreshResponse.ok) return { kind: 'failed' };

    const refreshHttpResponse: HttpResponse<RefreshTokenResponse> =
      await refreshResponse.json();
    const accessToken = refreshHttpResponse.data?.accessToken;

    return accessToken ? { kind: 'refreshed', accessToken } : { kind: 'failed' };
  } catch {
    return { kind: 'failed' };
  }
}

function generateRedirectPath(
  pathname: string,
  isAuthenticated: boolean,
  publicPathSet: ReadonlySet<string>,
): '/' | '/login' | null {
  const isPublicPath = publicPathSet.has(pathname);
  if (isAuthenticated) return isPublicPath ? '/' : null;

  // Signed out: public (auth) pages are fine; everything else (and root) must authenticate.
  return isPublicPath ? null : '/login';
}

function generateRedirectUrl(redirectPath: '/' | '/login', request: NextRequest): URL {
  const redirectUrl = new URL(redirectPath, request.url);

  // Carry the original user intent destination to return the user there after sign-in.
  if (redirectPath === '/login' && request.nextUrl.pathname !== '/') {
    redirectUrl.searchParams.set('next', request.nextUrl.pathname);
  }
  return redirectUrl;
}

function rewriteWithPathPrefix(
  request: NextRequest,
  pathPrefix: string,
  requestHeaders: Headers,
): NextResponse {
  // rewrittenUrl output, which is a clone so `request.nextUrl` keeps the URL the browser sent:
  // - "https://cms.svntravel.com/topics?page=2" <- from request.nextUrl
  const rewrittenUrl = request.nextUrl.clone();

  // rewrittenUrl output after this step, with pathPrefix: "/cms" and pathname: "/topics":
  // - "https://cms.svntravel.com/cms/topics?page=2"
  rewrittenUrl.pathname = `${pathPrefix}${rewrittenUrl.pathname}`;

  // Next.js renders the page of "/cms/topics", the URL in the browser keeps "/topics?page=2".
  return NextResponse.rewrite(rewrittenUrl, { request: { headers: requestHeaders } });
}

function parseAccessTokenExp(accessToken: string | undefined): number | null {
  if (!accessToken) return null;
  try {
    return decodeJwt(accessToken).exp ?? null;
  } catch {
    // jose's decodeJwt throws error with code 500 on a malformed token.
    // Return null to swallow the decode error and report no exp,
    // so the caller treats it as "must refresh".
    return null;
  }
}
