import { ACTOR_KIND, type CurrentActorResponse } from '@svntravel/contract';
import { headers } from 'next/headers';
import { cache } from 'react';

import { OPERATOR_HOST } from '@/constants/app-constants';
import { generateActorKind } from '@/utils/generator/generate-actor-kind';

import { apiPrivate } from './_base';

export const getCurrentActorApiPrivate = cache(async () => {
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  const endpoint = actorKind === ACTOR_KIND.OPERATOR ? '/auth/operator/me' : '/auth/user/me';

  return apiPrivate<CurrentActorResponse>(endpoint, { method: 'GET' });
});
