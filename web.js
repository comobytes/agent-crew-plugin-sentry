// plugin-sdk/web.ts
var defineWebPlugin = (definition) => definition;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryNewTask.tsx
const __shared_react_0 = globalThis.__AGENT_CREW__.shared["react"];
const { useEffect, useState } = __shared_react_0;
const __shared_antd_1 = globalThis.__AGENT_CREW__.shared["antd"];
const { AutoComplete, Button, Flex, Tag, Typography } = __shared_antd_1;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/sentry.mappers.ts
var MAX_TEXT = 4e4;
var MAX_DRAFT = 12e3;
var CONTEXT_RADIUS = 2;
var CONTEXT_FRAMES = 6;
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
var toDraftFromIssue = (i, event, note) => ({
  title: `${i.shortId}: ${i.title}`.slice(0, 200),
  problem: `Investigate and fix this production error from Sentry.

${toTextFromIssue(i, event, note, MAX_DRAFT)}`,
  link: { label: i.shortId, url: i.url || void 0 }
});

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryNewTask.tsx
const __shared_react_jsx_runtime_2 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx, jsxs } = __shared_react_jsx_runtime_2;
var SentryNewTask = ({ ctx, open, linked, onPick, onClear }) => {
  const [status, setStatus] = useState(null);
  const [list, setList] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState(null);
  useEffect(() => {
    if (!open) return;
    setError(null);
    ctx.api("/status").then(async (s) => {
      setStatus(s);
      if (s.configured) {
        const r = await ctx.api("/issues").catch((e) => {
          setError(e.message);
          return null;
        });
        setList(r?.issues ?? []);
      }
    }).catch((e) => setStatus({ configured: false, error: e.message, organization: "", projects: [] }));
  }, [open, ctx]);
  const load = async (value) => {
    setBusy(true);
    setError(null);
    try {
      const { issue, event, eventError } = await ctx.api(`/issue?ref=${encodeURIComponent(value)}`);
      onPick(toDraftFromIssue(issue, event, eventError));
      setNote(eventError ? `The stack trace could not be loaded (${eventError}). The task has the issue details only.` : null);
      setText("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  if (!status) return null;
  if (!status.configured) return /* @__PURE__ */ jsxs(Typography.Paragraph, { type: "secondary", children: [
    "Sentry: ",
    status.error ?? "not set up"
  ] });
  if (linked) return /* @__PURE__ */ jsxs(Flex, { vertical: true, style: { marginBottom: 12 }, children: [
    /* @__PURE__ */ jsxs(Flex, { gap: 8, align: "center", children: [
      /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: "Linked to Sentry issue" }),
      /* @__PURE__ */ jsx(Tag, { closable: true, onClose: () => {
        setNote(null);
        onClear();
      }, children: linked })
    ] }),
    note && /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: note })
  ] });
  return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 12 }, children: [
    /* @__PURE__ */ jsxs(Flex, { gap: 8, children: [
      /* @__PURE__ */ jsx(
        AutoComplete,
        {
          style: { flex: 1 },
          value: text,
          onChange: setText,
          onSelect: (v) => void load(v),
          disabled: busy,
          popupMatchSelectWidth: true,
          options: list.map((i) => ({ value: i.id, label: `${i.shortId} \xB7 ${i.title} (${i.level}, ${i.count} events)` })),
          placeholder: "Start from a Sentry issue: pick one or paste WEB-4K2 / its link",
          filterOption: (input, o) => String(o?.label ?? "").toLowerCase().includes(input.toLowerCase())
        }
      ),
      /* @__PURE__ */ jsx(Button, { loading: busy, disabled: !text.trim(), onClick: () => void load(text.trim()), children: "Load" })
    ] }),
    error && /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: error })
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryTab.tsx
const __shared_react_3 = globalThis.__AGENT_CREW__.shared["react"];
const { useCallback, useEffect: useEffect3, useRef, useState: useState3 } = __shared_react_3;
const __shared_antd_4 = globalThis.__AGENT_CREW__.shared["antd"];
const { Alert: Alert2, Button: Button3, Card, Drawer, Flex: Flex3, Input, List, Select, Typography: Typography4 } = __shared_antd_4;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryBits.tsx
const __shared_antd_5 = globalThis.__AGENT_CREW__.shared["antd"];
const { Tag: Tag2, Typography: Typography2 } = __shared_antd_5;
const __shared_react_jsx_runtime_6 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx2, jsxs: jsxs2 } = __shared_react_jsx_runtime_6;
var LEVEL_COLORS = { fatal: "magenta", error: "red", warning: "orange", info: "blue", debug: "default", sample: "default" };
var LevelTag = ({ level }) => /* @__PURE__ */ jsx2(Tag2, { color: LEVEL_COLORS[level] ?? "default", style: { margin: 0 }, children: level });
var timeAgo = (iso, now = Date.now()) => {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso || "unknown";
  const s = Math.max(0, Math.round((now - t) / 1e3));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
var IssueCounts = ({ issue }) => /* @__PURE__ */ jsxs2(Typography2.Text, { type: "secondary", children: [
  issue.count.toLocaleString(),
  " events \xB7 ",
  issue.userCount.toLocaleString(),
  " users \xB7 last seen ",
  timeAgo(issue.lastSeen)
] });

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryDetail.tsx
const __shared_react_7 = globalThis.__AGENT_CREW__.shared["react"];
const { useEffect: useEffect2, useState: useState2 } = __shared_react_7;
const __shared_antd_8 = globalThis.__AGENT_CREW__.shared["antd"];
const { Alert, Button: Button2, Checkbox, Descriptions, Flex: Flex2, Skeleton, Typography: Typography3, theme } = __shared_antd_8;
const __shared_react_jsx_runtime_9 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx3, jsxs: jsxs3 } = __shared_react_jsx_runtime_9;
var Frame = ({ frame }) => {
  const { token } = theme.useToken();
  return /* @__PURE__ */ jsxs3("div", { style: { borderLeft: `3px solid ${frame.inApp ? token.colorPrimary : token.colorBorder}`, paddingLeft: 8 }, children: [
    /* @__PURE__ */ jsx3(Typography3.Text, { code: true, style: { wordBreak: "break-all" }, children: toLocationFromFrame(frame) }),
    frame.inApp && /* @__PURE__ */ jsx3(Typography3.Text, { type: "secondary", style: { marginLeft: 6, fontSize: 12 }, children: "in app" }),
    !!frame.context.length && /* @__PURE__ */ jsx3("pre", { style: { margin: "4px 0 0", padding: 8, overflowX: "auto", fontSize: 12, background: token.colorFillQuaternary, borderRadius: token.borderRadius }, children: frame.context.map((c) => /* @__PURE__ */ jsxs3("div", { style: c.line === frame.line ? { background: token.colorErrorBg, fontWeight: 600 } : void 0, children: [
      String(c.line).padStart(5),
      "  ",
      c.text
    ] }, c.line)) })
  ] });
};
var Exception = ({ exception, all }) => {
  const ordered = [...exception.frames].reverse();
  const anyInApp = ordered.some((f) => f.inApp);
  const shown = all || !anyInApp ? ordered : ordered.filter((f) => f.inApp);
  return /* @__PURE__ */ jsxs3(Flex2, { vertical: true, gap: 8, children: [
    /* @__PURE__ */ jsxs3(Typography3.Text, { strong: true, style: { wordBreak: "break-word" }, children: [
      exception.type,
      exception.value ? `: ${exception.value}` : ""
    ] }),
    shown.map((f, n) => /* @__PURE__ */ jsx3(Frame, { frame: f }, `${n}:${toLocationFromFrame(f)}`)),
    shown.length < ordered.length && /* @__PURE__ */ jsxs3(Typography3.Text, { type: "secondary", children: [
      ordered.length - shown.length,
      " framework frames hidden"
    ] }),
    !ordered.length && /* @__PURE__ */ jsx3(Typography3.Text, { type: "secondary", children: "No stack frames" })
  ] });
};
var SentryDetail = ({ ctx, issueId }) => {
  const [result, setResult] = useState2(null);
  const [error, setError] = useState2(null);
  const [all, setAll] = useState2(false);
  useEffect2(() => {
    let live = true;
    setResult(null);
    setError(null);
    ctx.api(`/issue?ref=${encodeURIComponent(issueId)}`).then((r) => {
      if (live) setResult(r);
    }).catch((e) => {
      if (live) setError(e.message);
    });
    return () => {
      live = false;
    };
  }, [ctx, issueId]);
  if (error) return /* @__PURE__ */ jsx3(Alert, { type: "error", showIcon: true, message: error });
  if (!result) return /* @__PURE__ */ jsx3(Skeleton, { active: true });
  const { issue, event, eventError } = result;
  const startTask = ctx.newTask;
  return /* @__PURE__ */ jsxs3(Flex2, { vertical: true, gap: 16, children: [
    /* @__PURE__ */ jsxs3(Flex2, { vertical: true, gap: 6, children: [
      /* @__PURE__ */ jsxs3(Flex2, { gap: 8, align: "center", wrap: true, children: [
        /* @__PURE__ */ jsx3(LevelTag, { level: issue.level }),
        /* @__PURE__ */ jsxs3(Typography3.Text, { type: "secondary", children: [
          issue.shortId,
          " \xB7 ",
          issue.project.slug
        ] })
      ] }),
      /* @__PURE__ */ jsx3(Typography3.Title, { level: 5, style: { margin: 0, wordBreak: "break-word" }, children: issue.title }),
      issue.culprit && /* @__PURE__ */ jsx3(Typography3.Text, { type: "secondary", style: { wordBreak: "break-word" }, children: issue.culprit }),
      /* @__PURE__ */ jsx3(IssueCounts, { issue }),
      /* @__PURE__ */ jsxs3(Flex2, { gap: 8, wrap: true, children: [
        issue.url && /* @__PURE__ */ jsx3(Button2, { size: "small", href: issue.url, target: "_blank", rel: "noreferrer", children: "Open in Sentry" }),
        startTask && /* @__PURE__ */ jsx3(Button2, { size: "small", type: "primary", onClick: () => startTask(toDraftFromIssue(issue, event, eventError)), children: "Start task" })
      ] })
    ] }),
    eventError && /* @__PURE__ */ jsx3(Alert, { type: "warning", showIcon: true, message: "The latest event could not be loaded", description: eventError }),
    event && /* @__PURE__ */ jsxs3(Flex2, { vertical: true, gap: 12, children: [
      /* @__PURE__ */ jsxs3(Flex2, { justify: "space-between", align: "center", wrap: true, gap: 8, children: [
        /* @__PURE__ */ jsxs3(Typography3.Text, { strong: true, children: [
          "Latest event \xB7 ",
          timeAgo(event.dateCreated),
          event.platform ? ` \xB7 ${event.platform}` : ""
        ] }),
        /* @__PURE__ */ jsx3(Checkbox, { checked: all, onChange: (e) => setAll(e.target.checked), children: "Show all frames" })
      ] }),
      event.exceptions.length ? event.exceptions.map((x, n) => /* @__PURE__ */ jsx3(Exception, { exception: x, all }, n)) : /* @__PURE__ */ jsx3(Typography3.Text, { type: "secondary", children: event.message || event.title || "The event has no stack trace." }),
      !!event.tags.length && /* @__PURE__ */ jsx3(Descriptions, { size: "small", bordered: true, column: 1, title: "Tags", items: event.tags.map((t) => ({ key: t.key, label: t.key, children: /* @__PURE__ */ jsx3("span", { style: { wordBreak: "break-word" }, children: t.value }) })) })
    ] })
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryTab.tsx
const __shared_react_jsx_runtime_10 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx4, jsxs: jsxs4 } = __shared_react_jsx_runtime_10;
var SentryTab = ({ ctx }) => {
  const [status, setStatus] = useState3(null);
  const [projects, setProjects] = useState3([]);
  const [project, setProject] = useState3();
  const [q, setQ] = useState3("");
  const [issues, setIssues] = useState3([]);
  const [errors, setErrors] = useState3([]);
  const [nextCursor, setNextCursor] = useState3();
  const [truncated, setTruncated] = useState3(false);
  const [loading, setLoading] = useState3(false);
  const [failure, setFailure] = useState3(null);
  const [selected, setSelected] = useState3(null);
  const request = useRef(0);
  const load = useCallback(async (cursor) => {
    const mine = ++request.current;
    setLoading(true);
    setFailure(null);
    try {
      const params = new URLSearchParams();
      if (project) params.set("project", project);
      if (q.trim()) params.set("q", q.trim());
      if (cursor) params.set("cursor", cursor);
      const r = await ctx.api(`/issues?${params}`);
      if (mine !== request.current) return;
      setIssues((cur) => cursor ? [...cur, ...r.issues.filter((i) => !cur.some((c) => c.id === i.id))] : r.issues);
      setErrors(r.errors);
      setNextCursor(r.nextCursor);
      setTruncated(r.truncated);
    } catch (e) {
      if (mine !== request.current) return;
      if (!cursor) {
        setIssues([]);
        setNextCursor(void 0);
        setTruncated(false);
      }
      setErrors([]);
      setFailure(e.message);
    } finally {
      if (mine === request.current) setLoading(false);
    }
  }, [ctx, project, q]);
  useEffect3(() => {
    ctx.api("/status").then(setStatus).catch((e) => setStatus({ configured: false, error: e.message, organization: "", projects: [] }));
  }, [ctx]);
  const ready = !!status?.configured;
  useEffect3(() => {
    if (ready) void load();
  }, [ready, load]);
  useEffect3(() => {
    if (ready) ctx.api("/projects").then((r) => setProjects(r.projects)).catch(() => setProjects([]));
  }, [ready, ctx]);
  if (!status) return null;
  if (!status.configured) return /* @__PURE__ */ jsx4(Card, { size: "small", title: "Sentry", children: /* @__PURE__ */ jsx4(Typography4.Text, { type: "secondary", children: status.error ?? "Not set up" }) });
  return /* @__PURE__ */ jsxs4(Flex3, { vertical: true, gap: 12, children: [
    /* @__PURE__ */ jsxs4(Flex3, { gap: 8, wrap: true, children: [
      /* @__PURE__ */ jsx4(
        Select,
        {
          style: { minWidth: 160, flex: "1 1 160px" },
          allowClear: true,
          placeholder: status.projects.length ? "All configured projects" : "All projects",
          value: project,
          onChange: setProject,
          options: projects.map((p) => ({ value: p.slug, label: p.name === p.slug ? p.slug : `${p.name} (${p.slug})` }))
        }
      ),
      /* @__PURE__ */ jsx4(
        Input.Search,
        {
          style: { flex: "2 1 200px" },
          placeholder: "Search, e.g. TypeError or level:fatal",
          allowClear: true,
          defaultValue: q,
          onSearch: setQ,
          enterButton: "Search"
        }
      ),
      /* @__PURE__ */ jsx4(Button3, { onClick: () => void load(), loading, children: "Refresh" })
    ] }),
    failure && /* @__PURE__ */ jsx4(Alert2, { type: "error", showIcon: true, message: failure, action: /* @__PURE__ */ jsx4(Button3, { size: "small", onClick: () => void load(), children: "Retry" }) }),
    errors.map((e) => /* @__PURE__ */ jsx4(Alert2, { type: "warning", showIcon: true, message: `${e.project}: ${e.message}` }, e.project)),
    truncated && !nextCursor && /* @__PURE__ */ jsx4(Alert2, { type: "info", showIcon: true, message: "Showing the newest issues of each project. Pick a project to page through all of them." }),
    /* @__PURE__ */ jsx4(
      List,
      {
        size: "small",
        bordered: true,
        loading: loading && !issues.length,
        dataSource: issues,
        locale: { emptyText: failure ? "Nothing to show" : q.trim() ? "No unresolved issues match" : "No unresolved issues" },
        loadMore: nextCursor ? /* @__PURE__ */ jsx4(Flex3, { justify: "center", style: { padding: 8 }, children: /* @__PURE__ */ jsx4(Button3, { loading, onClick: () => void load(nextCursor), children: "Load more" }) }) : null,
        renderItem: (i) => /* @__PURE__ */ jsx4(List.Item, { onClick: () => setSelected(i.id), style: { cursor: "pointer" }, children: /* @__PURE__ */ jsxs4(Flex3, { vertical: true, gap: 4, style: { minWidth: 0, width: "100%" }, children: [
          /* @__PURE__ */ jsx4(Typography4.Text, { strong: true, style: { wordBreak: "break-word" }, children: i.title }),
          /* @__PURE__ */ jsxs4(Flex3, { gap: 8, wrap: true, align: "center", children: [
            /* @__PURE__ */ jsx4(LevelTag, { level: i.level }),
            /* @__PURE__ */ jsxs4(Typography4.Text, { type: "secondary", children: [
              i.shortId,
              i.culprit ? ` \xB7 ${i.culprit}` : ""
            ] })
          ] }),
          /* @__PURE__ */ jsxs4(Flex3, { gap: 8, wrap: true, align: "center", children: [
            /* @__PURE__ */ jsx4(IssueCounts, { issue: i }),
            i.url && /* @__PURE__ */ jsx4("a", { href: i.url, target: "_blank", rel: "noreferrer", onClick: (e) => e.stopPropagation(), children: "Open in Sentry" })
          ] })
        ] }) })
      }
    ),
    /* @__PURE__ */ jsx4(Drawer, { open: !!selected, onClose: () => setSelected(null), width: "min(720px, 100vw)", destroyOnHidden: true, title: issues.find((i) => i.id === selected)?.shortId ?? "Issue", children: selected && /* @__PURE__ */ jsx4(SentryDetail, { ctx, issueId: selected }) })
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/web.tsx
var web_default = defineWebPlugin({ Tab: SentryTab, NewTask: SentryNewTask });
export {
  web_default as default
};
