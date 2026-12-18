export const ACTOR_KIND = {
  USER: 'USER',
  OPERATOR: 'OPERATOR',
} as const;

export type ActorKind = (typeof ACTOR_KIND)[keyof typeof ACTOR_KIND];
