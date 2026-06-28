/** Generate a short, unique-enough id for history items. */
export function createId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${Date.now().toString(36)}-${rand}`;
}
