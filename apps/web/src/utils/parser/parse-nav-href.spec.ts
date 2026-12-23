import { beforeAll, describe, expect, it } from '@jest/globals';

let parseNavHref: (customUrl: string | null) => string;

// The module reads the address of the site from this variable while it loads.
beforeAll(async () => {
  process.env.NEXT_PUBLIC_SITE_BASE_URL = 'https://svntravel.com';
  ({ parseNavHref } = await import('./parse-nav-href'));
});

describe('parseNavHref', () => {
  it.each([
    '/tours',
    '/tours?page=2#list',
    '#',
    '#top',
    'mailto:contact@svntravel.com',
    'tel:0900000000',
  ])('returns %p unchanged', (customUrl) => {
    expect(parseNavHref(customUrl)).toBe(customUrl);
  });

  it('keeps only the path, the query and the hash of a URL of this site', () => {
    expect(parseNavHref('https://svntravel.com/tours?page=2#list')).toBe('/tours?page=2#list');
  });

  it.each([
    ['https://facebook.com/svntravelcom', 'https://facebook.com/svntravelcom'],
    ['http://facebook.com', 'http://facebook.com'],
    ['facebook.com', 'https://facebook.com'],
  ])('answers the off-site link %p with %p', (customUrl, href) => {
    expect(parseNavHref(customUrl)).toBe(href);
  });

  it.each([null, '', 'contact us', 'https://', 'https://contact us', 'javascript:alert(1)'])(
    'answers %p with the home page',
    (customUrl) => {
      expect(parseNavHref(customUrl)).toBe('/');
    },
  );
});
