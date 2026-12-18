import { describe, expect, it } from '@jest/globals';

import { toAuthorResponse } from './user.mapper.js';

const author = {
  id: 'owner',
  email: 'owner@svntravel.com',
  fullName: 'Owner',
};

describe('toAuthorResponse', () => {
  it('shows the recorded author', () => {
    expect(toAuthorResponse(author)).toEqual({
      id: 'owner',
      email: 'owner@svntravel.com',
      fullName: 'Owner',
    });
  });

  it('answers null when no author is recorded', () => {
    expect(toAuthorResponse(null)).toBeNull();
  });
});
