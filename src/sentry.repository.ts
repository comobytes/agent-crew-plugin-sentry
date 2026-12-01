import { toNextCursorFromLink } from './sentry.mappers.js';

export type SentryConn = { baseUrl: string; token: string };
/** A list is sent as a repeated parameter. */
export type SentryQuery = Record<string, string | number | string[]>;
export type SentryPage = { data: unknown; nextCursor?: string; /** Total matches, from the `X-Hits` header. */ hits?: number };

export type SentryRepository = {
  /** GET a JSON endpoint. `nextCursor` comes from the Link header, if there is a next page. */
  json(conn: SentryConn, path: string, query?: SentryQuery): Promise<SentryPage>;
};

const TIMEOUT_MS = 20_000;
const SEG = '[A-Za-z0-9_.-]+';
/** Everything this plugin reads. Nothing else is ever requested, so a bad ref cannot reach another endpoint. */
const ALLOWED = [
  new RegExp(`^/api/0/organizations/${SEG}/$`),
  new RegExp(`^/api/0/organizations/${SEG}/projects/$`),
  new RegExp(`^/api/0/organizations/${SEG}/environments/$`),
  new RegExp(`^/api/0/organizations/${SEG}/shortids/[A-Za-z0-9_-]+/$`),
  new RegExp(`^/api/0/organizations/${SEG}/issues/$`),
  /^\/api\/0\/issues\/\d+\/$/,
  /^\/api\/0\/issues\/\d+\/events\/latest\/$/,
];

const redact = (s: string, token: string) => (token ? s.split(token).join('***') : s);

/** Turns a failed response into a message a person can act on. `detail` is Sentry's own explanation, if any. */
export const toErrorFromResponse = (status: number, headers: Headers, detail: string): Error => {
  const more = detail ? ` (${detail})` : '';
  switch (status) {
    case 401: return new Error('Sentry rejected the token (invalid, expired or revoked). Check the token in Settings → Plugins → Sentry.');
    case 403: return new Error(`The token is not allowed to read this. It needs the event:read, project:read and org:read scopes${more}.`);
    case 404: return new Error('Not found: the organization, project or issue does not exist, or the token cannot see it.');
    case 429: {
      const wait = Number(headers.get('retry-after'));
      return new Error(`Sentry rate limit reached. ${wait > 0 ? `Try again in ${Math.ceil(wait)} seconds.` : 'Try again in a minute.'}`);
    }
    default: return new Error(`Sentry answered ${status}${detail ? `: ${detail}` : ''}`);
  }
};

async function get(conn: SentryConn, path: string, query: SentryQuery): Promise<Response> {
  if (!ALLOWED.some((re) => re.test(path))) throw new Error(`Refusing to request ${path}`);
  const url = new URL(`${conn.baseUrl}${path}`);
  for (const [k, v] of Object.entries(query)) for (const one of [v].flat()) url.searchParams.append(k, String(one));
  let res: Response;
  try {
    res = await globalThis.fetch(url, {
      method: 'GET', redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Authorization: `Bearer ${conn.token}`, Accept: 'application/json', 'User-Agent': 'agent-crew-sentry-plugin' },
    });
  } catch (e) {
    const timedOut = (e as Error).name === 'TimeoutError' || (e as Error).name === 'AbortError';
    throw new Error(redact(timedOut ? `Sentry did not answer within ${TIMEOUT_MS / 1000} seconds (${url.host})` : `Could not reach Sentry at ${url.host}: ${(e as Error).message}`, conn.token));
  }
  if (res.ok) return res;
  let detail = '';
  try { detail = String(((await res.json()) as { detail?: unknown }).detail ?? ''); } catch { /* not JSON */ }
  throw new Error(redact(toErrorFromResponse(res.status, res.headers, detail.slice(0, 300)).message, conn.token));
}

/** The only code that talks to Sentry: GET requests with the token, no decisions. */
export const sentryRepository: SentryRepository = {
  async json(conn, path, query = {}) {
    const res = await get(conn, path, query);
    let data: unknown;
    try { data = await res.json(); } catch { throw new Error('Unexpected response from Sentry (not JSON). Is the base URL right?'); }
    const hits = Number(res.headers.get('x-hits'));
    return { data, nextCursor: toNextCursorFromLink(res.headers.get('link')), ...(Number.isFinite(hits) && res.headers.has('x-hits') ? { hits } : {}) };
  },
};
