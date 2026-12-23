/** Puts values into {placeholders}. A missing value leaves the placeholder visible, so it is noticed. */
export const interpolate = (text: string, vars?: Record<string, string | number | null | undefined>): string =>
  vars ? text.replace(/\{(\w+)\}/g, (all, name: string) => (vars[name] === undefined || vars[name] === null ? all : String(vars[name]))) : text;
