import { ACTOR_KIND, type CurrentActorResponse } from '@svntravel/contract';

/**
 * @param actor - `getActor()` of the current actor provider, e.g. a User holding an owner role.
 * @returns `true` for the Super Admin and for a User holding an owner role; `false` for any other actor and for `null`.
 *
 * @example
 * hasFullAccess({ kind: 'OPERATOR', isSuperAdmin: true, … });           // → true
 * hasFullAccess({ kind: 'USER', userRole: { isOwner: true, … }, … });  // → true
 * hasFullAccess({ kind: 'USER', userRole: { isOwner: false, … }, … }); // → false
 * hasFullAccess(null);                                                 // → false
 */
export function hasFullAccess(actor: CurrentActorResponse | null): boolean {
  if (!actor) return false;

  return actor.kind === ACTOR_KIND.OPERATOR ? actor.isSuperAdmin : actor.userRole.isOwner;
}
