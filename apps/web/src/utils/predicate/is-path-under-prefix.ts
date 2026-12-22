/**
 * @param pathname - A URL's path, e.g. `'/cms/blogs'`.
 * @param pathPrefix - e.g. `'/cms'`.
 * @returns `true` when the path is the prefix itself or a path below it.
 *   The root prefix `'/'` matches only `'/'` itself.
 *
 * @example
 * isPathUnderPrefix('/cms/blogs', '/cms');
 * // → true
 *
 * isPathUnderPrefix('/cms-tips', '/cms');
 * // → false  a landing page slug
 */
export function isPathUnderPrefix(pathname: string, pathPrefix: string): boolean {
  return pathname === pathPrefix || pathname.startsWith(`${pathPrefix}/`);
}
