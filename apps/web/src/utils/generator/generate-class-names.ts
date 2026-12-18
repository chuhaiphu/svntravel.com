type ClassNameValue = string | boolean | null | undefined | ClassNameValue[];

/**
 * @param inputs - Class names, conditions or nested lists, e.g.
 *   `'button', isActive && 'active', ['icon', null]`.
 * @returns The truthy names joined by one space, e.g. `'button active icon'`.
 *
 * @example
 * generateClassNames('button', true && 'active', ['icon', null]); // → 'button active icon'
 * generateClassNames('button', false && 'active', undefined);     // → 'button'
 */
export function generateClassNames(...inputs: ClassNameValue[]): string {
  const classNames: string[] = [];

  for (const input of inputs) {
    if (!input) continue;

    if (typeof input === 'string') {
      classNames.push(input);
    } else if (Array.isArray(input)) {
      const innerClassNames = generateClassNames(...input);
      if (innerClassNames) classNames.push(innerClassNames);
    }
  }

  return classNames.join(' ');
}
