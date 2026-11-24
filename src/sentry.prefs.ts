const KEY = 'agent-crew.sentry.defaultSkill.';

/** The skill a person made the default of a project in this browser. Storage can be blocked: then there is none. */
export const readDefaultSkill = (project: string): string | undefined => {
  try { return globalThis.localStorage?.getItem(KEY + project.toLowerCase()) || undefined; } catch { return undefined; }
};

export const writeDefaultSkill = (project: string, skill: string): void => {
  try { globalThis.localStorage?.setItem(KEY + project.toLowerCase(), skill); } catch { /* it just does not stick */ }
};
