import { createRequire as __createRequire } from 'node:module';
const require = __createRequire(import.meta.url);

// node_modules/@comobytes/agent-crew-sdk/dist/index.js
var definePlugin = (definition) => definition;

// src/sentry.mappers.ts
var DEFAULT_BASE_URL = "https://sentry.io";
var MAX_QUERY = 200;
var MAX_FRAMES = 60;
var MAX_CONTEXT_LINE = 300;
var MAX_TEXT = 4e4;
var CONTEXT_RADIUS = 2;
var CONTEXT_FRAMES = 6;
var MAX_CRUMBS = 30;
var MAX_RUNS = 500;
var PERIODS = ["24h", "14d"];
var SORTS = ["date", "freq", "user", "new"];
var DEFAULT_PERIOD = "24h";
var isRaw = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var str = (v) => typeof v === "string" ? v : "";
var num = (v) => {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : 0;
};
var unexpected = (what) => new Error(`Unexpected response from Sentry (${what})`);
var toSafeUrl = (v) => /^https?:\/\//i.test(str(v)) ? str(v) : "";
var SEGMENT = /^[A-Za-z0-9_.-]+$/;
var isSegment = (s) => SEGMENT.test(s) && !/^\.+$/.test(s);
var toSlugFromInput = (v) => {
  const s = String(v ?? "").trim();
  return isSegment(s) ? s : void 0;
};
var toOrganizationFromSetting = (v) => {
  const s = String(v ?? "").trim();
  if (!s) return "";
  const slug = toSlugFromInput(s);
  if (!slug) throw new Error(`"${s}" is not an organization slug. Use the slug from your Sentry URL, e.g. acme.`);
  return slug;
};
var toProjectsFromSetting = (v) => {
  const seen = /* @__PURE__ */ new Map();
  for (const part of String(v ?? "").split(/[\s,]+/).filter(Boolean)) {
    const slug = toSlugFromInput(part);
    if (!slug) throw new Error(`"${part}" is not a project slug. Use project slugs separated by commas.`);
    if (!seen.has(slug.toLowerCase())) seen.set(slug.toLowerCase(), slug);
  }
  return [...seen.values()];
};
var LOCAL_HOSTS = /* @__PURE__ */ new Set(["localhost", "127.0.0.1", "[::1]"]);
var toBaseUrlFromInput = (v) => {
  const raw = String(v ?? "").trim() || DEFAULT_BASE_URL;
  const bad = new Error("Sentry base URL must be a https:// address, e.g. https://sentry.io or https://sentry.example.com");
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw bad;
  }
  if (u.protocol !== "https:" && !(u.protocol === "http:" && LOCAL_HOSTS.has(u.hostname))) throw bad;
  if (u.username || u.password) throw new Error("Sentry base URL must not contain a username or password. Put the token in the token setting.");
  return `${u.origin}${u.pathname}`.replace(/\/+$/, "");
};
var toRefFromInput = (input, baseUrl) => {
  const s = String(input ?? "").trim();
  if (/^\d+$/.test(s)) return { kind: "id", id: s };
  if (/^https?:\/\//i.test(s)) {
    let u;
    try {
      u = new URL(s);
    } catch {
    }
    const base = new URL(baseUrl).hostname.toLowerCase();
    const host = u?.hostname.toLowerCase() ?? "";
    if (u && host !== base && !host.endsWith(`.${base}`)) throw new Error(`That link is not on ${base}`);
    const m = u?.pathname.match(/\/issues\/(\d+)(?:\/|$)/);
    if (m) return { kind: "id", id: m[1] };
  } else if (/^[A-Za-z0-9][A-Za-z0-9_-]*-[A-Za-z0-9]+$/.test(s)) {
    return { kind: "short", shortId: s.toUpperCase() };
  }
  throw new Error("Enter an issue id, a short id like WEB-4K2, or a link to a Sentry issue");
};
var toSearchTextFromInput = (v) => (
  // eslint-disable-next-line no-control-regex
  String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, MAX_QUERY)
);
var toPeriodFromInput = (v) => {
  const s = String(v ?? "").trim();
  return PERIODS.includes(s) ? s : DEFAULT_PERIOD;
};
var toSortFromInput = (v) => {
  const s = String(v ?? "").trim();
  return SORTS.includes(s) ? s : "date";
};
var toEnvironmentsFromInput = (v) => [...new Set([v].flat().flatMap((one) => toEnvironmentFromInput(one) ?? []))];
var toEnvironmentFromInput = (v) => {
  const s = String(v ?? "").trim();
  if (!s) return void 0;
  if (!/^[A-Za-z0-9 _.:-]{1,64}$/.test(s)) throw new Error(`"${s.slice(0, 40)}" is not an environment name`);
  return s;
};
var LOCAL_PATH = /^(?:\/|~\/|[A-Za-z]:[\\/])\S.*$/;
var toPairsFromSetting = (v, what, check) => {
  const out = {};
  for (const part of String(v ?? "").split(/[\n;,]+/).map((p) => p.trim()).filter(Boolean)) {
    const at = part.indexOf("=");
    const key = at > 0 ? toSlugFromInput(part.slice(0, at)) : void 0;
    const value = at > 0 ? part.slice(at + 1).trim() : "";
    if (!key || !value) throw new Error(`"${part.slice(0, 60)}" is not a ${what}. Use project=value, separated by commas.`);
    out[key.toLowerCase()] = check(value, key);
  }
  return out;
};
var toRepoMapFromSetting = (v) => toPairsFromSetting(v, "project \u2192 repository pair", (value, key) => {
  if (!LOCAL_PATH.test(value)) throw new Error(`The repository of ${key} must be an absolute path, e.g. /Users/me/${key}`);
  return value;
});
var toSkillMapFromSetting = (v) => toPairsFromSetting(v, "project \u2192 skill pair", (value, key) => {
  if (!/^[A-Za-z0-9][A-Za-z0-9_:.-]*$/.test(value)) throw new Error(`"${value.slice(0, 40)}" is not a skill name (project ${key})`);
  return value;
});
var fromRunsToRunStates = (runs) => {
  const out = {};
  for (const r of runs.slice(0, MAX_RUNS)) {
    const state = r.status === "done" ? "done" : /^(failed|cancelled|canceled|error|stopped)$/.test(r.status) ? void 0 : "running";
    if (!state) continue;
    for (const l of r.links) {
      if (!l.label || out[l.label]?.state === "running" && state === "done") continue;
      out[l.label] = { id: r.id, title: r.title, status: r.status, state, ...r.prUrl ? { prUrl: toSafeUrl(r.prUrl) || void 0 } : {} };
    }
  }
  return out;
};
var toCursorFromInput = (v) => {
  const s = String(v ?? "").trim();
  if (!s) return void 0;
  if (!/^[A-Za-z0-9:_-]{1,100}$/.test(s)) throw new Error("Invalid page cursor");
  return s;
};
var toNextCursorFromLink = (link) => {
  for (const part of String(link ?? "").split(/,(?=\s*<)/)) {
    if (!/rel="next"/.test(part) || !/results="true"/.test(part)) continue;
    const m = part.match(/cursor="([^"]+)"/);
    if (m && /^[A-Za-z0-9:_-]{1,100}$/.test(m[1])) return m[1];
  }
  return void 0;
};
var fromRawProjectToProject = (v) => {
  const r = isRaw(v) ? v : {};
  const slug = str(r.slug);
  return {
    slug,
    name: str(r.name) || slug,
    ...str(r.platform) ? { platform: str(r.platform) } : {},
    ...Array.isArray(r.environments) ? { environments: r.environments.map(str).filter(Boolean) } : {}
  };
};
var fromRawStatsToStats = (v) => {
  if (!isRaw(v)) return { key: "", values: [] };
  const key = Object.keys(v).find((k) => Array.isArray(v[k])) ?? "";
  const rows = key ? v[key] : [];
  return { key, values: rows.map((row) => Array.isArray(row) ? num(row[1]) : 0) };
};
var fromRawIssueToIssue = (v) => {
  if (!isRaw(v) || !str(v.id)) throw unexpected("issue");
  const stats = fromRawStatsToStats(v.stats);
  return {
    id: str(v.id),
    shortId: str(v.shortId) || str(v.id),
    title: str(v.title) || str(isRaw(v.metadata) ? v.metadata.title : "") || "(no title)",
    culprit: str(v.culprit),
    level: str(v.level) || "error",
    status: str(v.status),
    count: num(v.count),
    userCount: num(v.userCount),
    firstSeen: str(v.firstSeen),
    lastSeen: str(v.lastSeen),
    url: toSafeUrl(v.permalink),
    project: fromRawProjectToProject(v.project),
    stats: stats.values,
    statsKey: stats.key,
    isNew: v.substatus === "new",
    regressed: v.substatus === "regressed",
    escalating: v.substatus === "escalating"
  };
};
var fromRawListToIssues = (v) => {
  if (!Array.isArray(v)) throw unexpected("issue list");
  return v.map(fromRawIssueToIssue);
};
var fromRawListToProjects = (v) => {
  if (!Array.isArray(v)) throw unexpected("project list");
  return v.map(fromRawProjectToProject).filter((p) => p.slug);
};
var fromRawFrameToFrame = (v) => {
  const r = isRaw(v) ? v : {};
  const line = num(r.lineNo);
  const column = num(r.colNo);
  const context = (Array.isArray(r.context) ? r.context : []).flatMap((c) => Array.isArray(c) && typeof c[0] === "number" && typeof c[1] === "string" ? [{ line: c[0], text: c[1].slice(0, MAX_CONTEXT_LINE) }] : []);
  return {
    filename: str(r.filename) || str(r.absPath) || str(r.module) || "(unknown file)",
    function: str(r.function),
    ...line > 0 ? { line } : {},
    ...column > 0 ? { column } : {},
    inApp: r.inApp === true,
    context
  };
};
var fromRawExceptionToException = (v) => {
  const r = isRaw(v) ? v : {};
  const frames = isRaw(r.stacktrace) && Array.isArray(r.stacktrace.frames) ? r.stacktrace.frames : [];
  const handled = isRaw(r.mechanism) && typeof r.mechanism.handled === "boolean" ? r.mechanism.handled : void 0;
  return { type: str(r.type) || "Error", value: str(r.value), frames: frames.slice(-MAX_FRAMES).map(fromRawFrameToFrame), ...handled === void 0 ? {} : { handled } };
};
var fromRawEventToEvent = (v) => {
  if (!isRaw(v)) throw unexpected("event");
  const entries = Array.isArray(v.entries) ? v.entries : [];
  const exceptions = entries.flatMap((e) => {
    if (!isRaw(e) || e.type !== "exception" || !isRaw(e.data) || !Array.isArray(e.data.values)) return [];
    return e.data.values.map(fromRawExceptionToException);
  });
  const tags = (Array.isArray(v.tags) ? v.tags : []).flatMap((t) => isRaw(t) && str(t.key) ? [{ key: str(t.key), value: str(t.value) }] : []);
  const breadcrumbs = entries.flatMap((e) => {
    if (!isRaw(e) || e.type !== "breadcrumbs" || !isRaw(e.data) || !Array.isArray(e.data.values)) return [];
    return e.data.values.flatMap((c) => isRaw(c) ? [{ timestamp: str(c.timestamp), category: str(c.category) || str(c.type), message: str(c.message).slice(0, MAX_CONTEXT_LINE), level: str(c.level) || "info" }] : []);
  }).slice(-MAX_CRUMBS);
  return {
    eventId: str(v.eventID) || str(v.id),
    dateCreated: str(v.dateCreated),
    title: str(v.title),
    message: str(v.message),
    platform: str(v.platform),
    exceptions,
    tags,
    breadcrumbs
  };
};
var cut = (s, max, note) => s.length > max ? `${s.slice(0, max)}
\u2026 ${note}` : s;
var toCompactCount = (n) => {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}m`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
};
var toLocationFromFrame = (f) => `${f.filename}${f.line ? `:${f.line}${f.column ? `:${f.column}` : ""}` : ""}${f.function ? ` in ${f.function}` : ""}`;
var toLinesFromException = (e, withContext) => {
  const lines = [`${e.type}${e.value ? `: ${e.value}` : ""}`];
  let shown = 0;
  for (const f of [...e.frames].reverse()) {
    lines.push(`  at ${toLocationFromFrame(f)}${f.inApp ? " [in app]" : ""}`);
    if (withContext && f.inApp && f.line && shown < CONTEXT_FRAMES) {
      const near = f.context.filter((c) => Math.abs(c.line - f.line) <= CONTEXT_RADIUS);
      for (const c of near) lines.push(`    ${c.line === f.line ? ">" : " "} ${c.line} | ${c.text}`);
      if (near.length) shown++;
    }
  }
  return lines;
};
var toHeaderFromIssue = (i) => [
  `Sentry issue ${i.shortId}: ${i.title}`,
  `Project: ${i.project.slug || "unknown"} \xB7 level: ${i.level}${i.status ? ` \xB7 status: ${i.status}` : ""} \xB7 ${toCompactCount(i.count)} events \xB7 ${toCompactCount(i.userCount)} users`,
  `First seen ${i.firstSeen || "unknown"} \xB7 last seen ${i.lastSeen || "unknown"}`,
  ...i.culprit ? [`Culprit: ${i.culprit}`] : [],
  ...i.url ? [`Link: ${i.url}`] : []
];
var toTextFromIssue = (i, event, note, max = MAX_TEXT) => {
  const out = toHeaderFromIssue(i);
  if (!event) {
    out.push("", note ? `Latest event could not be loaded: ${note}` : "No event is available for this issue.");
  } else {
    out.push("", `Latest event ${event.eventId || ""}${event.dateCreated ? ` (${event.dateCreated})` : ""}${event.platform ? ` \xB7 platform: ${event.platform}` : ""}`);
    if (event.exceptions.length) {
      out.push("Stack trace (most recent call first; chained exceptions oldest first):");
      for (const e of event.exceptions) out.push("", ...toLinesFromException(e, true));
    } else {
      out.push(event.message || event.title ? `Message: ${event.message || event.title}` : "The event has no stack trace.");
    }
    if (event.tags.length) out.push("", `Tags: ${event.tags.map((t) => `${t.key}=${t.value}`).join(", ")}`);
  }
  return cut(out.join("\n"), max, "cut");
};
var toLineFromIssue = (i) => `${i.shortId} [${i.level}] ${i.title} \xB7 ${i.project.slug} \xB7 ${toCompactCount(i.count)} events, ${toCompactCount(i.userCount)} users \xB7 last seen ${i.lastSeen}${i.url ? `
  ${i.url}` : ""} (id ${i.id})`;

// src/sentry.repository.ts
var TIMEOUT_MS = 2e4;
var SEG = "[A-Za-z0-9_.-]+";
var ALLOWED = [
  new RegExp(`^/api/0/organizations/${SEG}/$`),
  new RegExp(`^/api/0/organizations/${SEG}/projects/$`),
  new RegExp(`^/api/0/organizations/${SEG}/environments/$`),
  new RegExp(`^/api/0/organizations/${SEG}/shortids/[A-Za-z0-9_-]+/$`),
  new RegExp(`^/api/0/organizations/${SEG}/issues/$`),
  /^\/api\/0\/issues\/\d+\/$/,
  /^\/api\/0\/issues\/\d+\/events\/latest\/$/
];
var redact = (s, token) => token ? s.split(token).join("***") : s;
var toErrorFromResponse = (status, headers, detail) => {
  const more = detail ? ` (${detail})` : "";
  switch (status) {
    case 401:
      return new Error("Sentry rejected the token (invalid, expired or revoked). Check the token in Settings \u2192 Plugins \u2192 Sentry.");
    case 403:
      return new Error(`The token is not allowed to read this. It needs the event:read, project:read and org:read scopes${more}.`);
    case 404:
      return new Error("Not found: the organization, project or issue does not exist, or the token cannot see it.");
    case 429: {
      const wait = Number(headers.get("retry-after"));
      return new Error(`Sentry rate limit reached. ${wait > 0 ? `Try again in ${Math.ceil(wait)} seconds.` : "Try again in a minute."}`);
    }
    default:
      return new Error(`Sentry answered ${status}${detail ? `: ${detail}` : ""}`);
  }
};
async function get(conn, path, query) {
  if (!ALLOWED.some((re) => re.test(path))) throw new Error(`Refusing to request ${path}`);
  const url = new URL(`${conn.baseUrl}${path}`);
  for (const [k, v] of Object.entries(query)) for (const one of [v].flat()) url.searchParams.append(k, String(one));
  let res;
  try {
    res = await globalThis.fetch(url, {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Authorization: `Bearer ${conn.token}`, Accept: "application/json", "User-Agent": "agent-crew-sentry-plugin" }
    });
  } catch (e) {
    const timedOut = e.name === "TimeoutError" || e.name === "AbortError";
    throw new Error(redact(timedOut ? `Sentry did not answer within ${TIMEOUT_MS / 1e3} seconds (${url.host})` : `Could not reach Sentry at ${url.host}: ${e.message}`, conn.token));
  }
  if (res.ok) return res;
  let detail = "";
  try {
    detail = String((await res.json()).detail ?? "");
  } catch {
  }
  throw new Error(redact(toErrorFromResponse(res.status, res.headers, detail.slice(0, 300)).message, conn.token));
}
var sentryRepository = {
  async json(conn, path, query = {}) {
    const res = await get(conn, path, query);
    let data;
    try {
      data = await res.json();
    } catch {
      throw new Error("Unexpected response from Sentry (not JSON). Is the base URL right?");
    }
    const hits = Number(res.headers.get("x-hits"));
    return { data, nextCursor: toNextCursorFromLink(res.headers.get("link")), ...Number.isFinite(hits) && res.headers.has("x-hits") ? { hits } : {} };
  }
};

// src/sentry.service.ts
var NO_TOKEN = "Set your Sentry auth token in Settings \u2192 Plugins \u2192 Sentry.";
var NO_ORG = "Set your Sentry organization slug in Settings \u2192 Plugins \u2192 Sentry.";
var PAGE_SIZE = 25;
var MAX_PROJECT_PAGES = 3;
var MAX_PROJECTS = 50;
var MAX_READ_PROJECTS = 20;
var PROJECT_CONCURRENCY = 4;
var SORTERS = {
  date: (a, b) => b.lastSeen.localeCompare(a.lastSeen),
  freq: (a, b) => b.count - a.count,
  user: (a, b) => b.userCount - a.userCount,
  new: (a, b) => b.firstSeen.localeCompare(a.firstSeen)
};
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}
function createSentryService(repo, getSettings) {
  const conn = () => {
    const token = String(getSettings().token ?? "").trim();
    if (!token) throw new Error(NO_TOKEN);
    const org = toOrganizationFromSetting(getSettings().organization);
    if (!org) throw new Error(NO_ORG);
    return { baseUrl: toBaseUrlFromInput(getSettings().baseUrl), token, org };
  };
  const configuredProjects = () => toProjectsFromSetting(getSettings().defaultProject);
  const orgProjects = async (c) => {
    const all = [];
    let cursor;
    for (let page = 0; page < MAX_PROJECT_PAGES; page++) {
      const res = await repo.json(c, `/api/0/organizations/${c.org}/projects/`, cursor ? { cursor } : {});
      all.push(...fromRawListToProjects(res.data));
      if (!res.nextCursor) {
        cursor = void 0;
        break;
      }
      cursor = res.nextCursor;
    }
    all.sort((a, b) => a.name.localeCompare(b.name));
    return { projects: all.slice(0, MAX_PROJECTS), truncated: !!cursor || all.length > MAX_PROJECTS };
  };
  const listOne = async (c, project, f, cursor, limit = PAGE_SIZE) => {
    const res = await repo.json(c, `/api/0/organizations/${c.org}/issues/`, {
      project,
      query: `is:unresolved${f.q ? ` ${f.q}` : ""}`,
      limit,
      statsPeriod: f.period,
      groupStatsPeriod: f.period,
      sort: f.sort,
      ...f.environments.length ? { environment: f.environments } : {},
      ...cursor ? { cursor } : {}
    });
    return { issues: fromRawListToIssues(res.data), next: res.nextCursor, hits: res.hits };
  };
  const toFilters2 = (o) => ({
    q: toSearchTextFromInput(o.q),
    period: toPeriodFromInput(o.period),
    sort: toSortFromInput(o.sort),
    environments: toEnvironmentsFromInput(o.environment)
  });
  return {
    /** Never throws: a problem with the setup is reported in `error` so the tab can explain it. */
    status() {
      let projects = [];
      let organization = "";
      let baseUrl = "";
      let repos = {};
      let skills = {};
      try {
        organization = toOrganizationFromSetting(getSettings().organization);
        projects = configuredProjects();
        baseUrl = toBaseUrlFromInput(getSettings().baseUrl);
        repos = toRepoMapFromSetting(getSettings().projectRepos);
        skills = toSkillMapFromSetting(getSettings().projectSkills);
      } catch (e) {
        return { configured: false, error: e.message, organization, projects: [] };
      }
      if (!String(getSettings().token ?? "").trim()) return { configured: false, error: NO_TOKEN, organization, projects, baseUrl };
      if (!organization) return { configured: false, error: NO_ORG, organization, projects, baseUrl };
      return { configured: true, organization, projects, baseUrl, repos, skills };
    },
    /**
     * The projects to show: the configured ones, or the organization's, each with its unresolved count for the same
     * filters as the list. A count that cannot be read is left out; it never fails the call.
     */
    async projects(o = {}) {
      const c = conn();
      const configured = configuredProjects();
      const f = toFilters2(o);
      let found;
      if (configured.length) {
        const org = await orgProjects(c).catch(() => ({ projects: [], truncated: false }));
        found = {
          projects: configured.map((slug) => org.projects.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ?? { slug, name: slug }),
          truncated: false
        };
      } else found = await orgProjects(c);
      const counted = await mapLimit(found.projects.slice(0, MAX_READ_PROJECTS), PROJECT_CONCURRENCY, async (p) => {
        try {
          return { ...p, unresolved: (await listOne(c, p.slug, f, void 0, 1)).hits };
        } catch {
          return p;
        }
      });
      return { projects: [...counted, ...found.projects.slice(MAX_READ_PROJECTS)], truncated: found.truncated };
    },
    /** The environments of the organization, for the filter. */
    async environments() {
      const res = await repo.json(conn(), `/api/0/organizations/${conn().org}/environments/`);
      const names = Array.isArray(res.data) ? res.data.flatMap((e) => e && typeof e === "object" && typeof e.name === "string" ? [e.name] : []) : [];
      return { environments: [...new Set(names)].sort() };
    },
    /**
     * Unresolved issues of the projects asked for, or of the configured projects (every project when none is set), newest first.
     * A project that fails is reported in `errors`; the others still list. `anyProject` lets the agent tool search a
     * project that is not in the settings.
     */
    async list(o = {}, anyProject = false) {
      const c = conn();
      const configured = configuredProjects();
      const f = toFilters2(o);
      const cursor = toCursorFromInput(o.cursor);
      let targets = configured;
      let cut2 = false;
      const asked = [o.project ?? []].flat().filter(Boolean);
      if (asked.length) {
        targets = [...new Set(asked.map((one) => {
          const wanted = toSlugFromInput(one);
          if (!wanted) throw new Error(`"${one}" is not a project slug`);
          const known = configured.find((p) => p.toLowerCase() === wanted.toLowerCase());
          if (configured.length && !known && !anyProject) throw new Error(`${wanted} is not in the project list of the Sentry plugin settings`);
          return known ?? wanted;
        }))].slice(0, MAX_READ_PROJECTS);
      } else if (!targets.length) {
        const all = (await orgProjects(c)).projects.map((p) => p.slug);
        cut2 = all.length > MAX_READ_PROJECTS;
        targets = all.slice(0, MAX_READ_PROJECTS);
        if (!targets.length) return { issues: [], errors: [], truncated: false, hits: {}, cursors: {} };
      }
      if (targets.length === 1) {
        const r = await listOne(c, targets[0], f, cursor);
        return {
          issues: r.issues,
          errors: [],
          nextCursor: r.next,
          truncated: false,
          hits: r.hits === void 0 ? {} : { [targets[0]]: r.hits },
          cursors: r.next ? { [targets[0]]: r.next } : {}
        };
      }
      const results = await mapLimit(targets, PROJECT_CONCURRENCY, async (p) => {
        try {
          return { project: p, error: void 0, ...await listOne(c, p, f) };
        } catch (e) {
          return { project: p, issues: [], next: void 0, hits: void 0, error: e.message };
        }
      });
      const issues = [];
      const errors = [];
      const hits = {};
      const cursors = {};
      let more = cut2;
      for (const r of results) {
        if (r.error !== void 0) {
          errors.push({ project: r.project, message: r.error });
          continue;
        }
        issues.push(...r.issues);
        more ||= !!r.next;
        if (r.hits !== void 0) hits[r.project] = r.hits;
        if (r.next) cursors[r.project] = r.next;
      }
      if (errors.length && errors.length === results.length) throw new Error(errors[0].message);
      issues.sort(SORTERS[f.sort] ?? SORTERS.date);
      return { issues, errors, truncated: more, hits, cursors };
    },
    /** The issue with its latest event. A failure to load the event is reported without losing the issue. */
    async issue(input) {
      const c = conn();
      const ref = toRefFromInput(input, c.baseUrl);
      let id;
      if (ref.kind === "id") id = ref.id;
      else {
        const short = (await repo.json(c, `/api/0/organizations/${c.org}/shortids/${ref.shortId}/`)).data;
        id = String(short?.groupId ?? "");
        if (!/^\d+$/.test(id)) throw new Error(`Issue ${ref.shortId} was not found`);
      }
      const issue = fromRawIssueToIssue((await repo.json(c, `/api/0/issues/${id}/`)).data);
      try {
        return { issue, event: fromRawEventToEvent((await repo.json(c, `/api/0/issues/${id}/events/latest/`)).data) };
      } catch (e) {
        return { issue, eventError: e.message };
      }
    }
  };
}

// src/server.ts
var toFilters = (q) => ({
  q: toQueryString(q.get("q")),
  environment: q.getAll("environment"),
  period: toQueryString(q.get("period")),
  sort: toQueryString(q.get("sort"))
});
var toQueryString = (v) => v === void 0 || v === null || v === "" ? void 0 : String(v);
var createSentryPlugin = (repo) => {
  let getSettings = () => ({});
  return definePlugin({
    setup(ctx) {
      getSettings = () => ctx.settings.get();
      const sentry = createSentryService(repo, () => ctx.settings.get());
      ctx.router.get("/status", () => sentry.status()).get("/projects", (req) => sentry.projects(toFilters(req.query))).get("/environments", () => sentry.environments()).get("/issues", (req) => sentry.list({
        project: req.query.getAll("project"),
        cursor: toQueryString(req.query.get("cursor")),
        ...toFilters(req.query)
      })).get("/issue", (req) => sentry.issue(req.query.get("ref"))).get("/runs", () => ({ runs: fromRunsToRunStates(ctx.runs.list()) }));
      const stopWatching = ctx.runs.onStatus(() => ctx.emit("runs-changed"));
      ctx.agentTools.add(
        {
          name: "search_issues",
          description: 'Search unresolved Sentry issues (production errors). Use it to find errors related to the task. Searches errors seen in the last 14 days, in the projects set in the plugin settings unless you pass project. The query uses Sentry search syntax, e.g. "TypeError", "level:fatal" or "release:1.2.3".',
          input: {
            query: { type: "string", description: "Words or Sentry search filters; empty lists the most recently seen", optional: true },
            project: { type: "string", description: "Project slug to search instead of the configured ones", optional: true }
          },
          handler: async (args) => {
            const r = await sentry.list({ project: toQueryString(args.project), q: toQueryString(args.query), period: "14d" }, true);
            const lines = r.issues.map(toLineFromIssue);
            if (r.errors.length) lines.push("", ...r.errors.map((e) => `Could not read ${e.project}: ${e.message}`));
            if (r.nextCursor || r.truncated) lines.push("", "There are more results; narrow the query or pass a project.");
            return lines.length ? lines.join("\n") : "No unresolved issues found.";
          }
        },
        {
          name: "get_issue",
          description: "Read one Sentry issue with its latest event: stack trace (most recent call first) and tags. Use it when the task mentions a Sentry issue such as WEB-4K2 or a Sentry link.",
          input: { ref: { type: "string", description: "Issue id, short id like WEB-4K2, or the issue URL" } },
          handler: async (args) => {
            const r = await sentry.issue(args.ref);
            return toTextFromIssue(r.issue, r.event, r.eventError);
          }
        }
      );
      return stopWatching;
    },
    /** The one method is the auth token: read the organization (org:read) and its projects (project:read). */
    async checkAuth() {
      const values = getSettings();
      const token = String(values.token ?? "").trim();
      if (!token) return { state: "off", title: "No auth token set", detail: "Create a token with the event:read, project:read and org:read scopes and set it in Settings \u2192 Plugins \u2192 Sentry.", reason: "not-set" };
      let baseUrl;
      let organization;
      try {
        baseUrl = toBaseUrlFromInput(values.baseUrl);
        organization = toOrganizationFromSetting(values.organization);
      } catch (e) {
        return { state: "error", title: e.message, reason: "not-configured" };
      }
      const host = new URL(baseUrl).host;
      if (!organization) return { state: "warn", title: "Organization slug missing", detail: "Set the organization slug in Settings \u2192 Plugins \u2192 Sentry to test the token.", host, reason: "not-configured" };
      try {
        await repo.json({ baseUrl, token }, `/api/0/organizations/${organization}/`);
        await repo.json({ baseUrl, token }, `/api/0/organizations/${organization}/projects/`);
      } catch (e) {
        const message = e.message;
        const rejected = /rejected the token|not allowed to read/.test(message);
        return { state: "error", title: /not allowed/.test(message) ? "The token is missing a scope" : rejected ? "Sentry rejected the token" : "Sentry could not be reached", detail: message, host, reason: rejected ? "rejected" : "error" };
      }
      return { state: "ok", title: `Token accepted for ${organization}`, host, reason: "ok" };
    },
    async validateSettings(values) {
      toBaseUrlFromInput(values.baseUrl);
      const organization = toOrganizationFromSetting(values.organization);
      toProjectsFromSetting(values.defaultProject);
      toRepoMapFromSetting(values.projectRepos);
      toSkillMapFromSetting(values.projectSkills);
      const token = String(values.token ?? "").trim();
      if (!token) return;
      if (!organization) throw new Error("Sentry: set the organization slug together with the token");
      try {
        await repo.json({ baseUrl: toBaseUrlFromInput(values.baseUrl), token }, `/api/0/organizations/${organization}/`);
      } catch (e) {
        throw new Error(`Sentry: ${e.message}`);
      }
    }
  });
};
var server_default = createSentryPlugin(sentryRepository);
export {
  createSentryPlugin,
  server_default as default
};
