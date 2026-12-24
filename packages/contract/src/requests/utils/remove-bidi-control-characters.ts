// Bidi control characters set the direction of text and are not visible in an input field.
// A copied phone number can carry them, e.g. U+202A before the number and U+202C after it.
// RFC 3987, section 4.1, states that a link must not contain them.
// Example: removeBidiControlCharacters('https://example.com/\u202Etxt.exe')
// -> 'https://example.com/txt.exe'.
export const removeBidiControlCharacters = (value: string): string =>
  value.replaceAll(/\p{Bidi_Control}/gu, '');
