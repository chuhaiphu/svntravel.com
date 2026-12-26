import { PAGE_TYPE } from '@svntravel/contract';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getCaptchaSettingApiPublic } from '@/apis/captcha-setting-apis';
import { getAllPagesApiPublic, getPageBySlugApiPublic } from '@/apis/page-apis';
import { getSiteSettingApiPublic } from '@/apis/site-setting-apis';
import { DetailPageSkeleton } from '@/components/landing/_shared/detail-page-skeleton/detail-page-skeleton';
import { PageDetailPageContent } from '@/components/landing/pages/page-detail-page-content/page-detail-page-content';
import {
  SEO_DESCRIPTION_LENGTH_MAX,
  SHARED_OPEN_GRAPH,
} from '@/constants/site-setting-constants';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';

const PAGE_SLUG_PLACEHOLDER = '__placeholder__';

interface PageDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const pagesResponse = await getAllPagesApiPublic();
  const paramList = (pagesResponse.data ?? []).map((page) => ({ slug: page.slug }));

  return paramList.length > 0 ? paramList : [{ slug: PAGE_SLUG_PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pageResponse = await getPageBySlugApiPublic(slug);
  const page = pageResponse.data;

  if (!page) return {};

  const description =
    formatRichTextExcerpt(page.content, SEO_DESCRIPTION_LENGTH_MAX) || undefined;
  const path = `/${page.slug}`;

  return {
    title: page.title,
    description,
    openGraph: {
      ...SHARED_OPEN_GRAPH,
      url: path,
      title: page.title,
      description,
      images: page.mainImageUrl ? [page.mainImageUrl] : [],
    },
    alternates: { canonical: path },
  };
}

export default function PageDetailPage({ params }: PageDetailPageProps) {
  return (
    <Suspense fallback={<DetailPageSkeleton />}>
      <PageDetailSection params={params} />
    </Suspense>
  );
}

async function PageDetailSection({ params }: PageDetailPageProps) {
  const { slug } = await params;
  const [pageResponse, siteSettingResponse] = await Promise.all([
    getPageBySlugApiPublic(slug),
    getSiteSettingApiPublic(),
  ]);
  if (!pageResponse.data) notFound();

  const page = pageResponse.data;
  const captchaSettingResponse =
    page.type === PAGE_TYPE.CONTACT ? await getCaptchaSettingApiPublic() : undefined;

  return (
    <PageDetailPageContent
      page={page}
      siteSetting={siteSettingResponse.data}
      captchaSiteKey={captchaSettingResponse?.data?.siteKey ?? null}
    />
  );
}
