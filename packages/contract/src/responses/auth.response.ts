import type { EmbeddedUserResponse, EmbeddedUserRoleResponse } from './user.response.js';
import type { ACTOR_KIND } from '../constants/actor.constant.js';
import type { AuthProvider } from '../constants/auth.constant.js';

export interface SignInTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface UserSignInResponse {
  user: EmbeddedUserResponse;
  token: SignInTokenResponse;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface AbilityResponse {
  permissions: string[];
}

export interface CurrentUserResponse extends EmbeddedUserResponse {
  kind: typeof ACTOR_KIND.USER;
  createdAt: string;
  userRole: EmbeddedUserRoleResponse;
  ability: AbilityResponse;
  auths: { provider: AuthProvider }[];
}

export interface CurrentOperatorResponse {
  kind: typeof ACTOR_KIND.OPERATOR;
  id: string;
  email: string;
  fullName: string | null;
  isSuperAdmin: boolean;
  createdAt: string;
  ability: AbilityResponse;
}

export type CurrentActorResponse = CurrentUserResponse | CurrentOperatorResponse;

export interface OperatorSignInResponse {
  token: SignInTokenResponse;
}
