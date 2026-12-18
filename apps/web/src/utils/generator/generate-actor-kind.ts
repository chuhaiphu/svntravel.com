import { ACTOR_KIND, type ActorKind } from '@svntravel/contract';

/**
 * @param host - The request `Host` header, e.g. `cms-sup.svntravel.com`.
 * @param operatorHost - `OPERATOR_HOST`, the host of the Operator realm, e.g. `cms-sup.svntravel.com`.
 * @returns `OPERATOR` for the Operator host, `USER` for any other host.
 *
 * @example
 * generateActorKind('cms-sup.svntravel.com', 'cms-sup.svntravel.com'); // → 'OPERATOR'
 * generateActorKind('cms.svntravel.com', 'cms-sup.svntravel.com');     // → 'USER'
 */
export function generateActorKind(host: string, operatorHost: string): ActorKind {
  return host === operatorHost ? ACTOR_KIND.OPERATOR : ACTOR_KIND.USER;
}
