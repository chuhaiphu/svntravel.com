import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND } from '@svntravel/contract';

import { generateActorKind } from './generate-actor-kind';

describe('generateActorKind', () => {
  it.each([
    ['cms-sup.svntravel.com', 'cms-sup.svntravel.com'],
    ['cms-sup.localhost:3000', 'cms-sup.localhost:3000'],
  ])('reads %p under the Operator host %p as the Operator realm', (host, operatorHost) => {
    expect(generateActorKind(host, operatorHost)).toBe(ACTOR_KIND.OPERATOR);
  });

  it.each([
    ['cms.svntravel.com', 'cms-sup.svntravel.com'],
    ['svntravel.com', 'cms-sup.svntravel.com'],
    ['cms.localhost:3000', 'cms-sup.localhost:3000'],
    ['', 'cms-sup.svntravel.com'],
  ])('reads %p under the Operator host %p as the User realm', (host, operatorHost) => {
    expect(generateActorKind(host, operatorHost)).toBe(ACTOR_KIND.USER);
  });
});
