import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getContactSubmissionsApiPrivate } from '@/apis/contact-submission-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ContactsPageContent } from '@/components/cms/contacts/contacts-page-content/contacts-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['name', 'createdAt'] as const;

type ContactSubmissionSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface ContactSubmissionListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}

interface CmsContactsPageProps {
  searchParams: Promise<ContactSubmissionListParam>;
}

export default function CmsContactsPage({ searchParams }: CmsContactsPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <ContactsSection searchParams={searchParams} />
    </Suspense>
  );
}

async function ContactsSection({ searchParams }: CmsContactsPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadContactSubmission = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.CONTACT_SUBMISSION,
  );
  if (!canReadContactSubmission) redirect('/');

  const param = await searchParams;

  const contactSubmissionPageResponse = await getContactSubmissionsApiPrivate({
    page: Number(param.page) || undefined,
    limit: Number(param.limit) || undefined,
    search: param.search,
    sortBy: parseSortBy(param.sortBy),
    sortOrder: parseSortOrder(param.sortOrder),
  });
  if (!contactSubmissionPageResponse.data)
    throw generateApiError(contactSubmissionPageResponse);

  return <ContactsPageContent contactSubmissionPage={contactSubmissionPageResponse.data} />;
}

function parseSortBy(value?: string): ContactSubmissionSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}
