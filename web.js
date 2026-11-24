// plugin-sdk/web.ts
var defineWebPlugin = (definition) => definition;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryNewTask.tsx
const __shared_react_0 = globalThis.__AGENT_CREW__.shared["react"];
const { useEffect, useState } = __shared_react_0;
const __shared_antd_1 = globalThis.__AGENT_CREW__.shared["antd"];
const { AutoComplete, Button, Flex, Tag, Typography } = __shared_antd_1;
const __shared_styled_components_2 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled = __shared_styled_components_2.default ?? __shared_styled_components_2;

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
var toDraftFromIssue = (i, event, note, repoPath) => ({
  title: `${i.shortId}: ${i.title}`.slice(0, 200),
  problem: `Investigate and fix this production error from Sentry.

${toTextFromIssue(i, event, note, MAX_DRAFT)}`,
  link: { label: i.shortId, url: i.url || void 0 },
  // Hosts that know `repoPath` preselect the repository; older ones ignore it.
  ...repoPath ? { repoPath } : {}
});
var toDraftFromIssues = (issues, repoPath) => ({
  title: `Fix ${issues.length} Sentry errors: ${issues.map((i) => i.shortId).join(", ")}`.slice(0, 200),
  problem: `Investigate and fix these production errors from Sentry.

${issues.map((i) => toHeaderFromIssue(i).join("\n")).join("\n\n")}`.slice(0, MAX_DRAFT),
  link: { label: issues.map((i) => i.shortId).join(" ") },
  ...repoPath ? { repoPath } : {}
});

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryNewTask.tsx
const __shared_react_jsx_runtime_3 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx, jsxs } = __shared_react_jsx_runtime_3;
var Block = styled.div`
  margin-bottom: 12px;
`;
var Fill = styled.div`
  flex: 1;
  .ant-select { width: 100%; }
`;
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
  const handleClear = () => {
    setNote(null);
    onClear();
  };
  if (!status) return null;
  if (!status.configured) return /* @__PURE__ */ jsxs(Typography.Paragraph, { type: "secondary", children: [
    "Sentry: ",
    status.error ?? "not set up"
  ] });
  if (linked) return /* @__PURE__ */ jsxs(Block, { children: [
    /* @__PURE__ */ jsxs(
      Flex,
      {
        gap: 8,
        align: "center",
        children: [
          /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: "Linked to Sentry issue" }),
          /* @__PURE__ */ jsx(
            Tag,
            {
              closable: true,
              onClose: handleClear,
              children: linked
            }
          )
        ]
      }
    ),
    note && /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: note })
  ] });
  return /* @__PURE__ */ jsxs(Block, { children: [
    /* @__PURE__ */ jsxs(Flex, { gap: 8, children: [
      /* @__PURE__ */ jsx(Fill, { children: /* @__PURE__ */ jsx(
        AutoComplete,
        {
          value: text,
          onChange: setText,
          onSelect: (v) => void load(v),
          disabled: busy,
          popupMatchSelectWidth: true,
          options: list.map((i) => ({ value: i.id, label: `${i.shortId} \xB7 ${i.title} (${i.level}, ${i.count} events)` })),
          placeholder: "Start from a Sentry issue: pick one or paste WEB-4K2 / its link",
          filterOption: (input, o) => String(o?.label ?? "").toLowerCase().includes(input.toLowerCase())
        }
      ) }),
      /* @__PURE__ */ jsx(
        Button,
        {
          loading: busy,
          disabled: !text.trim(),
          onClick: () => void load(text.trim()),
          children: "Load"
        }
      )
    ] }),
    error && /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: error })
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryTab.tsx
const __shared_react_4 = globalThis.__AGENT_CREW__.shared["react"];
const { useCallback, useEffect: useEffect4, useMemo, useRef, useState: useState5 } = __shared_react_4;
const __shared_antd_5 = globalThis.__AGENT_CREW__.shared["antd"];
const { Alert: Alert3, Button: Button6, Drawer, Input: Input3, Segmented, Select: Select2, message } = __shared_antd_5;
const __shared_styled_components_6 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled10 = __shared_styled_components_6.default ?? __shared_styled_components_6;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryBits.tsx
const __shared_styled_components_7 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled2 = __shared_styled_components_7.default ?? __shared_styled_components_7;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/sentry.view.ts
var LEVELS = ["fatal", "error", "warning", "info"];
var DEFAULT_LEVELS = ["fatal", "error", "warning"];
var PERIOD_OPTIONS = ["1h", "24h", "7d", "14d"];
var SORT_OPTIONS = [{ value: "date", label: "last seen" }, { value: "freq", label: "events" }, { value: "user", label: "users" }, { value: "new", label: "first seen" }];
var ROWS_SHOWN = 5;
var countLevels = (issues) => {
  const out = {};
  for (const i of issues) out[i.level] = (out[i.level] ?? 0) + 1;
  return out;
};
var toFilterLevel = (level) => LEVELS.includes(level) ? level : "info";
var filterByLevels = (issues, levels) => issues.filter((i) => levels.includes(toFilterLevel(i.level)));
var groupByProject = (issues, order, keepEmpty = false) => {
  const groups = /* @__PURE__ */ new Map();
  for (const p of order) groups.set(p.slug.toLowerCase(), { slug: p.slug, name: p.name, platform: p.platform, issues: [] });
  for (const i of issues) {
    const key = i.project.slug.toLowerCase();
    const g = groups.get(key) ?? { slug: i.project.slug, name: i.project.name, platform: i.project.platform, issues: [] };
    g.issues.push(i);
    groups.set(key, g);
  }
  return [...groups.values()].filter((g) => keepEmpty || g.issues.length);
};
var mentionsSentry = (s) => /sentry/i.test(`${s.name} ${s.description ?? ""}`);
var splitSkills = (skills, filter = "") => {
  const f = filter.trim().toLowerCase();
  const shown = skills.filter((s) => !f || `${s.name} ${s.description ?? ""}`.toLowerCase().includes(f));
  return { suggested: shown.filter(mentionsSentry), other: shown.filter((s) => !mentionsSentry(s)) };
};
var toFailureKind = (message2) => {
  if (/rejected the token/i.test(message2)) return "token";
  if (/not allowed to read|scope/i.test(message2)) return "scope";
  if (/could not reach|did not answer/i.test(message2)) return "unreachable";
  return "other";
};
var toSparkPoints = (values, w, h) => {
  if (values.length < 2) return "";
  const max = Math.max(...values, 1);
  const step = w / (values.length - 1);
  return values.map((v, n) => `${+(n * step).toFixed(1)},${+(h - v / max * (h - 2) - 1).toFixed(1)}`).join(" ");
};
var toRepoForProject = (repos, slug) => repos?.[slug.toLowerCase()];

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryBits.tsx
const __shared_react_jsx_runtime_8 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment, jsx: jsx2, jsxs: jsxs2 } = __shared_react_jsx_runtime_8;
var LEVEL_COLOR = { fatal: "magenta", error: "red", warning: "orange", info: "blue" };
var levelColor = (token, level) => token[LEVEL_COLOR[level] ?? "colorTextTertiary"];
var Pill = styled2.span`
  display: inline-block;
  padding: 0 6px;
  border: 1px solid ${({ $color, theme }) => $color ?? theme.token.colorBorder};
  border-radius: ${({ theme }) => theme.token.borderRadiusSM}px;
  color: ${({ $color, theme }) => $color ?? theme.token.colorTextSecondary};
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
`;
var Chip = Pill;
var LevelTag = ({ level }) => /* @__PURE__ */ jsx2(LevelPill, { $level: level, children: level });
var LevelPill = styled2.span`
  display: inline-block;
  padding: 0 6px;
  border-radius: ${({ theme }) => theme.token.borderRadiusSM}px;
  background: ${({ $level, theme }) => levelColor(theme.token, $level)};
  color: ${({ theme }) => theme.token.colorBgBase};
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
`;
var LevelBar = styled2.span`
  align-self: stretch;
  width: 3px;
  border-radius: 2px;
  background: ${({ $level, theme }) => levelColor(theme.token, $level)};
`;
var timeAgo = (iso, now = Date.now()) => {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso || "unknown";
  const s = Math.max(0, Math.round((now - t) / 1e3));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
var Svg = styled2.svg`
  flex: none;
  color: ${({ theme }) => theme.token.colorTextTertiary};
`;
var Spark = ({ values, label }) => {
  const points = toSparkPoints(values, 72, 22);
  return /* @__PURE__ */ jsx2(
    Svg,
    {
      width: 72,
      height: 22,
      viewBox: "0 0 72 22",
      role: "img",
      "aria-label": label,
      children: points ? /* @__PURE__ */ jsx2(
        "polyline",
        {
          points,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.5
        }
      ) : /* @__PURE__ */ jsx2(
        "line",
        {
          x1: 0,
          y1: 21,
          x2: 72,
          y2: 21,
          stroke: "currentColor",
          strokeWidth: 1
        }
      )
    }
  );
};
var Muted = styled2.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;
var IssueFlags = ({ issue }) => /* @__PURE__ */ jsxs2(Fragment, { children: [
  issue.isNew && /* @__PURE__ */ jsx2(Chip, { children: "new" }),
  issue.regressed && /* @__PURE__ */ jsx2(Chip, { children: "regressed" }),
  issue.escalating && /* @__PURE__ */ jsx2(Chip, { children: "escalating" })
] });

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryDetail.tsx
const __shared_react_9 = globalThis.__AGENT_CREW__.shared["react"];
const { Fragment: Fragment2, useEffect: useEffect2, useState: useState3 } = __shared_react_9;
const __shared_antd_10 = globalThis.__AGENT_CREW__.shared["antd"];
const { Alert, Button: Button2, Skeleton, Tabs } = __shared_antd_10;
const __shared_styled_components_11 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled4 = __shared_styled_components_11.default ?? __shared_styled_components_11;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentrySkillMenu.tsx
const __shared_react_12 = globalThis.__AGENT_CREW__.shared["react"];
const { useState: useState2 } = __shared_react_12;
const __shared_antd_13 = globalThis.__AGENT_CREW__.shared["antd"];
const { Dropdown, Input, Tooltip } = __shared_antd_13;
const __shared_styled_components_14 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled3 = __shared_styled_components_14.default ?? __shared_styled_components_14;
const __shared_react_jsx_runtime_15 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx3, jsxs: jsxs3 } = __shared_react_jsx_runtime_15;
var OTHER_SHOWN = 6;
var Panel = styled3.div`
  width: 280px;
  padding: 8px;
  border: 1px solid ${({ theme }) => theme.token.colorBorder};
  border-radius: ${({ theme }) => theme.token.borderRadius}px;
  background: ${({ theme }) => theme.token.colorBgElevated};
`;
var Heading = styled3.div`
  margin: 8px 0 2px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 11px;
  text-transform: uppercase;
`;
var Item = styled3.button`
  display: block;
  width: 100%;
  padding: 4px 6px;
  border: 0;
  border-radius: ${({ theme }) => theme.token.borderRadiusSM}px;
  background: transparent;
  color: ${({ theme }) => theme.token.colorText};
  text-align: left;
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.token.colorFillSecondary}; }
`;
var Hint = styled3.div`
  margin-top: 8px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 12px;
`;
var More = styled3(Item)`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;
var SkillList = ({ skills, onPick }) => {
  const [filter, setFilter] = useState2("");
  const [all, setAll] = useState2(false);
  const { suggested, other } = splitSkills(skills, filter);
  const otherShown = all ? other : other.slice(0, OTHER_SHOWN);
  const pick = (name) => () => onPick(name);
  const renderItem = (s) => /* @__PURE__ */ jsx3(
    Item,
    {
      type: "button",
      title: s.description,
      onClick: pick(s.name),
      children: s.name
    },
    s.name
  );
  return /* @__PURE__ */ jsxs3(Panel, { children: [
    /* @__PURE__ */ jsx3(
      Input,
      {
        size: "small",
        allowClear: true,
        autoFocus: true,
        placeholder: "Filter skills",
        value: filter,
        onChange: (e) => setFilter(e.target.value)
      }
    ),
    !!suggested.length && /* @__PURE__ */ jsx3(Heading, { children: "suggested" }),
    suggested.map(renderItem),
    !!other.length && /* @__PURE__ */ jsx3(Heading, { children: "other skills" }),
    otherShown.map(renderItem),
    !all && other.length > OTHER_SHOWN && /* @__PURE__ */ jsxs3(
      More,
      {
        type: "button",
        onClick: () => setAll(true),
        children: [
          "all ",
          skills.length,
          " skills \u2192"
        ]
      }
    ),
    !suggested.length && !other.length && /* @__PURE__ */ jsx3(Hint, { children: "No skill matches." }),
    /* @__PURE__ */ jsx3(Hint, { children: "the issue URL is passed to the skill as its argument" })
  ] });
};
var SkillDropdown = ({ skills, enabled, onPick, children }) => {
  const [open, setOpen] = useState2(false);
  const handlePick = (name) => {
    setOpen(false);
    onPick(name);
  };
  if (!enabled) return /* @__PURE__ */ jsx3(Tooltip, { title: "Running a skill needs a newer Agent Crew", children: children({ disabled: true }) });
  return /* @__PURE__ */ jsx3(
    Dropdown,
    {
      trigger: ["click"],
      open,
      onOpenChange: setOpen,
      popupRender: () => /* @__PURE__ */ jsx3(
        SkillList,
        {
          skills,
          onPick: handlePick
        }
      ),
      children: children({ disabled: false })
    }
  );
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryDetail.tsx
const __shared_react_jsx_runtime_16 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment: Fragment3, jsx: jsx4, jsxs: jsxs4 } = __shared_react_jsx_runtime_16;
var Stack = styled4.div`
  display: grid;
  gap: 12px;
`;
var Line = styled4.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;
var Heading2 = styled4.h4`
  margin: 0;
  word-break: break-word;
`;
var Muted2 = styled4.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
  word-break: break-word;
`;
var FrameBox = styled4.div`
  padding-left: 8px;
  border-left: 3px solid ${({ $inApp, theme }) => $inApp ? theme.token.colorPrimary : theme.token.colorBorder};
`;
var Code = styled4.pre`
  margin: 4px 0 0;
  padding: 8px;
  overflow-x: auto;
  border-radius: ${({ theme }) => theme.token.borderRadius}px;
  background: ${({ theme }) => theme.token.colorFillQuaternary};
  font-size: 12px;
`;
var CodeLine = styled4.div`
  background: ${({ $hit, theme }) => $hit ? theme.token.colorErrorBg : "transparent"};
  font-weight: ${({ $hit }) => $hit ? 600 : 400};
`;
var Table = styled4.dl`
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 4px 16px;
  margin: 0;
  dd { margin: 0; word-break: break-word; }
  dt { color: ${({ theme }) => theme.token.colorTextSecondary}; }
`;
var FrameView = ({ frame }) => /* @__PURE__ */ jsxs4(FrameBox, { $inApp: frame.inApp, children: [
  /* @__PURE__ */ jsx4("code", { children: toLocationFromFrame(frame) }),
  !!frame.context.length && /* @__PURE__ */ jsx4(Code, { children: frame.context.map((c) => /* @__PURE__ */ jsxs4(
    CodeLine,
    {
      $hit: c.line === frame.line,
      children: [
        String(c.line).padStart(5),
        "  ",
        c.text
      ]
    },
    c.line
  )) })
] });
var ExceptionView = ({ exception }) => {
  const [all, setAll] = useState3(false);
  const ordered = [...exception.frames].reverse();
  const shown = all || !ordered.some((f) => f.inApp) ? ordered : ordered.filter((f) => f.inApp);
  const hidden = ordered.length - shown.length;
  return /* @__PURE__ */ jsxs4(Stack, { children: [
    /* @__PURE__ */ jsxs4("strong", { children: [
      exception.type,
      exception.value ? `: ${exception.value}` : ""
    ] }),
    shown.map((f, n) => /* @__PURE__ */ jsx4(
      FrameView,
      {
        frame: f
      },
      `${n}:${toLocationFromFrame(f)}`
    )),
    hidden > 0 && /* @__PURE__ */ jsxs4(
      Button2,
      {
        type: "link",
        size: "small",
        onClick: () => setAll(true),
        children: [
          "+ ",
          hidden,
          " framework frames hidden"
        ]
      }
    ),
    !ordered.length && /* @__PURE__ */ jsx4(Muted2, { children: "No stack frames" })
  ] });
};
var CrumbView = ({ crumb }) => /* @__PURE__ */ jsxs4("div", { children: [
  /* @__PURE__ */ jsxs4(Muted2, { children: [
    timeAgo(crumb.timestamp),
    " \xB7 ",
    crumb.category || "event",
    crumb.level !== "info" ? ` \xB7 ${crumb.level}` : ""
  ] }),
  crumb.message && /* @__PURE__ */ jsx4("div", { children: crumb.message })
] });
var TAG_ORDER = ["release", "environment", "browser", "url"];
var toTagRows = (event) => {
  const handled = event.exceptions.find((x) => x.handled !== void 0)?.handled;
  const rows = [...event.tags].sort((a, b) => (TAG_ORDER.indexOf(a.key) + 1 || 99) - (TAG_ORDER.indexOf(b.key) + 1 || 99)).map((t) => [t.key, t.value]);
  return handled === void 0 ? rows : [...rows, ["handled", handled ? "yes" : "no"]];
};
var EventTabs = ({ event }) => /* @__PURE__ */ jsx4(
  Tabs,
  {
    size: "small",
    items: [
      {
        key: "stack",
        label: "stack",
        children: event.exceptions.length ? /* @__PURE__ */ jsx4(Stack, { children: event.exceptions.map((x, n) => /* @__PURE__ */ jsx4(
          ExceptionView,
          {
            exception: x
          },
          n
        )) }) : /* @__PURE__ */ jsx4(Muted2, { children: event.message || event.title || "The event has no stack trace." })
      },
      {
        key: "breadcrumbs",
        label: `breadcrumbs${event.breadcrumbs.length ? ` (${event.breadcrumbs.length})` : ""}`,
        children: event.breadcrumbs.length ? /* @__PURE__ */ jsx4(Stack, { children: event.breadcrumbs.map((c, n) => /* @__PURE__ */ jsx4(
          CrumbView,
          {
            crumb: c
          },
          n
        )) }) : /* @__PURE__ */ jsx4(Muted2, { children: "No breadcrumbs." })
      },
      {
        key: "tags",
        label: "tags",
        children: toTagRows(event).length ? /* @__PURE__ */ jsx4(Table, { children: toTagRows(event).map(([k, v]) => /* @__PURE__ */ jsxs4(Fragment2, { children: [
          /* @__PURE__ */ jsx4("dt", { children: k }),
          /* @__PURE__ */ jsx4("dd", { children: v })
        ] }, k)) }) : /* @__PURE__ */ jsx4(Muted2, { children: "No tags." })
      }
    ]
  }
);
var SentryDetail = ({ ctx, issue: listed, skills, onTask, onSkill }) => {
  const [result, setResult] = useState3(null);
  const [error, setError] = useState3(null);
  useEffect2(() => {
    let live = true;
    setResult(null);
    setError(null);
    ctx.api(`/issue?ref=${encodeURIComponent(listed.id)}`).then((r) => {
      if (live) setResult(r);
    }).catch((e) => {
      if (live) setError(e.message);
    });
    return () => {
      live = false;
    };
  }, [ctx, listed.id]);
  const issue = { ...listed, ...result?.issue ?? {}, stats: listed.stats, statsKey: listed.statsKey };
  const event = result?.event;
  const [type, ...rest] = issue.title.split(": ");
  return /* @__PURE__ */ jsxs4(Stack, { children: [
    /* @__PURE__ */ jsxs4(Line, { children: [
      /* @__PURE__ */ jsx4(LevelTag, { level: issue.level }),
      /* @__PURE__ */ jsx4(Muted2, { children: issue.shortId }),
      /* @__PURE__ */ jsx4(IssueFlags, { issue })
    ] }),
    /* @__PURE__ */ jsx4(Heading2, { children: type }),
    !!rest.length && /* @__PURE__ */ jsx4(Muted2, { children: rest.join(": ") }),
    issue.culprit && /* @__PURE__ */ jsx4(Muted2, { children: issue.culprit }),
    /* @__PURE__ */ jsxs4(Muted2, { children: [
      issue.count.toLocaleString(),
      " events \xB7 ",
      issue.userCount.toLocaleString(),
      " users \xB7 first ",
      timeAgo(issue.firstSeen),
      " \xB7 last ",
      timeAgo(issue.lastSeen)
    ] }),
    /* @__PURE__ */ jsxs4(Line, { children: [
      /* @__PURE__ */ jsx4(
        Button2,
        {
          type: "primary",
          size: "small",
          disabled: !ctx.newTask || !result && !error,
          onClick: () => onTask(issue, event, result?.eventError ?? error ?? void 0),
          children: "start task"
        }
      ),
      /* @__PURE__ */ jsx4(
        SkillDropdown,
        {
          skills,
          enabled: !!ctx.runSkill,
          onPick: (s) => onSkill(s, issue),
          children: ({ disabled }) => /* @__PURE__ */ jsx4(
            Button2,
            {
              size: "small",
              disabled,
              children: "run skill \u25BE"
            }
          )
        }
      ),
      issue.url && /* @__PURE__ */ jsx4(
        Button2,
        {
          size: "small",
          href: issue.url,
          target: "_blank",
          rel: "noreferrer",
          children: "open in Sentry \u2197"
        }
      )
    ] }),
    error && /* @__PURE__ */ jsx4(
      Alert,
      {
        type: "error",
        showIcon: true,
        message: error
      }
    ),
    result?.eventError && /* @__PURE__ */ jsx4(
      Alert,
      {
        type: "warning",
        showIcon: true,
        message: "The latest event could not be loaded",
        description: result.eventError
      }
    ),
    !result && !error && /* @__PURE__ */ jsx4(Skeleton, { active: true }),
    event && /* @__PURE__ */ jsxs4(Fragment3, { children: [
      /* @__PURE__ */ jsxs4("strong", { children: [
        "latest event \xB7 ",
        timeAgo(event.dateCreated),
        event.platform ? ` \xB7 ${event.platform}` : ""
      ] }),
      /* @__PURE__ */ jsx4(EventTabs, { event })
    ] })
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryGroup.tsx
const __shared_antd_17 = globalThis.__AGENT_CREW__.shared["antd"];
const { Button: Button3, Tooltip: Tooltip2 } = __shared_antd_17;
const __shared_styled_components_18 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled6 = __shared_styled_components_18.default ?? __shared_styled_components_18;

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentrySidebar.tsx
const __shared_antd_19 = globalThis.__AGENT_CREW__.shared["antd"];
const { Checkbox, Select } = __shared_antd_19;
const __shared_styled_components_20 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled5 = __shared_styled_components_20.default ?? __shared_styled_components_20;
const __shared_react_jsx_runtime_21 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx5, jsxs: jsxs5 } = __shared_react_jsx_runtime_21;
var COLORS = ["#3d8bfd", "#9b6bff", "#2fb67c", "#e8a33d", "#e0566b", "#35b6c9"];
var projectColor = (slug) => {
  let h = 0;
  for (const ch of slug) h = h * 31 + ch.charCodeAt(0) >>> 0;
  return COLORS[h % COLORS.length];
};
var Side = styled5.aside`
  display: grid;
  align-content: start;
  gap: 16px;
  min-width: 0;
`;
var Title = styled5.div`
  margin-bottom: 4px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 11px;
  text-transform: uppercase;
`;
var Item2 = styled5.button`
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
  padding: 4px 8px;
  border: 0;
  border-radius: ${({ theme }) => theme.token.borderRadiusSM}px;
  background: ${({ $active, theme }) => $active ? theme.token.colorFillSecondary : "transparent"};
  color: ${({ theme }) => theme.token.colorText};
  text-align: left;
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.token.colorFillTertiary}; }
`;
var Mark = styled5.span`
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: ${({ $color }) => $color};
`;
var Count = styled5.span`
  margin-left: auto;
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
var LevelRow = styled5.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;
var Hint2 = styled5.div`
  padding: 0 8px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 12px;
`;
var SentrySidebar = ({ projects, project, levels, issues, environment, environments, onProject, onLevels, onEnvironment }) => {
  const counts = countLevels(issues);
  const total = projects.reduce((n, p) => n + (p.unresolved ?? 0), 0);
  const toggle = (level, on) => onLevels(on ? [...levels, level] : levels.filter((l) => l !== level));
  const envOptions = [{ value: "", label: "all environments" }, ...environments.map((e) => ({ value: e, label: e }))];
  return /* @__PURE__ */ jsxs5(Side, { children: [
    /* @__PURE__ */ jsxs5("div", { children: [
      /* @__PURE__ */ jsx5(Title, { children: "projects" }),
      /* @__PURE__ */ jsxs5(
        Item2,
        {
          type: "button",
          $active: !project,
          onClick: () => onProject(void 0),
          children: [
            "all projects",
            /* @__PURE__ */ jsx5(Count, { children: total || "" })
          ]
        }
      ),
      projects.map((p) => /* @__PURE__ */ jsxs5(
        Item2,
        {
          type: "button",
          $active: project?.toLowerCase() === p.slug.toLowerCase(),
          onClick: () => onProject(p.slug),
          children: [
            /* @__PURE__ */ jsx5(Mark, { $color: projectColor(p.slug) }),
            p.name,
            /* @__PURE__ */ jsx5(Count, { children: p.unresolved ?? "" })
          ]
        },
        p.slug
      )),
      /* @__PURE__ */ jsx5(Hint2, { title: "Set the project list in Settings \u2192 Plugins \u2192 Sentry (Default project)", children: "+ choose projects: Settings \u2192 Plugins" })
    ] }),
    /* @__PURE__ */ jsxs5("div", { children: [
      /* @__PURE__ */ jsx5(Title, { children: "level" }),
      LEVELS.map((l) => /* @__PURE__ */ jsxs5(LevelRow, { children: [
        /* @__PURE__ */ jsx5(
          Checkbox,
          {
            checked: levels.includes(l),
            onChange: (e) => toggle(l, e.target.checked),
            children: l
          }
        ),
        /* @__PURE__ */ jsx5(Count, { children: counts[l] ?? 0 })
      ] }, l))
    ] }),
    /* @__PURE__ */ jsxs5("div", { children: [
      /* @__PURE__ */ jsx5(Title, { children: "environment" }),
      /* @__PURE__ */ jsx5(
        Select,
        {
          size: "small",
          value: environment,
          options: envOptions,
          onChange: onEnvironment,
          popupMatchSelectWidth: false
        }
      )
    ] })
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryGroup.tsx
const __shared_react_jsx_runtime_22 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx6, jsxs: jsxs6 } = __shared_react_jsx_runtime_22;
var Section = styled6.section`
  border: 1px solid ${({ theme }) => theme.token.colorBorderSecondary};
  border-radius: ${({ theme }) => theme.token.borderRadiusLG}px;
  overflow: hidden;
`;
var Head = styled6.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 12px;
  background: ${({ theme }) => theme.token.colorFillQuaternary};
`;
var Toggle = styled6.button`
  display: flex;
  flex: 1;
  gap: 10px;
  align-items: center;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.token.colorText};
  text-align: left;
  cursor: pointer;
`;
var Tile = styled6.span`
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: ${({ theme }) => theme.token.borderRadiusSM}px;
  background: ${({ $color }) => $color};
  color: ${({ theme }) => theme.token.colorBgBase};
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
`;
var Meta = styled6.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
var Foot = styled6.div`
  display: flex;
  justify-content: center;
  padding: 6px;
  border-top: 1px solid ${({ theme }) => theme.token.colorBorderSecondary};
`;
var SentryGroup = ({ group, environment, hits, open, hidden, loadingMore, triage, onToggle, onMore, onTriage, children }) => /* @__PURE__ */ jsxs6(Section, { children: [
  /* @__PURE__ */ jsxs6(Head, { children: [
    /* @__PURE__ */ jsxs6(
      Toggle,
      {
        type: "button",
        "aria-expanded": open,
        onClick: onToggle,
        children: [
          /* @__PURE__ */ jsx6("span", { "aria-hidden": true, children: open ? "\u25BE" : "\u25B8" }),
          /* @__PURE__ */ jsx6(Tile, { $color: projectColor(group.slug), children: group.name.slice(0, 2) }),
          /* @__PURE__ */ jsx6("strong", { children: group.name }),
          /* @__PURE__ */ jsx6(Meta, { children: [group.platform, environment].filter(Boolean).join(" \xB7 ") }),
          /* @__PURE__ */ jsxs6(Meta, { children: [
            group.issues.length,
            hits !== void 0 && hits > group.issues.length ? ` of ${hits}` : "",
            " unresolved"
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx6(Tooltip2, { title: triage.reason, children: /* @__PURE__ */ jsx6(
      Button3,
      {
        size: "small",
        loading: triage.busy,
        disabled: !triage.enabled,
        onClick: onTriage,
        children: "\u26A1 triage project"
      }
    ) })
  ] }),
  open && children,
  open && hidden > 0 && /* @__PURE__ */ jsx6(Foot, { children: /* @__PURE__ */ jsxs6(
    Button3,
    {
      type: "link",
      size: "small",
      loading: loadingMore,
      onClick: onMore,
      children: [
        "+ show ",
        hidden,
        " more"
      ]
    }
  ) })
] });

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryRow.tsx
const __shared_antd_23 = globalThis.__AGENT_CREW__.shared["antd"];
const { Button: Button4, Checkbox: Checkbox2, Tooltip: Tooltip3 } = __shared_antd_23;
const __shared_styled_components_24 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled7 = __shared_styled_components_24.default ?? __shared_styled_components_24;
const __shared_react_jsx_runtime_25 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx7, jsxs: jsxs7 } = __shared_react_jsx_runtime_25;
var Row = styled7.div`
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto auto auto;
  gap: 12px;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid ${({ theme }) => theme.token.colorBorderSecondary};
  background: ${({ $selected, theme }) => $selected ? theme.token.colorFillSecondary : "transparent"};
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.token.colorFillTertiary}; }
  @media (max-width: 900px) {
    grid-template-columns: auto auto minmax(0, 1fr);
  }
`;
var Main = styled7.div`
  display: grid;
  gap: 2px;
  min-width: 0;
`;
var Line2 = styled7.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  min-width: 0;
`;
var Type = styled7.strong`
  word-break: break-word;
`;
var Muted3 = styled7.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
  word-break: break-word;
`;
var Counts = styled7.div`
  display: grid;
  min-width: 90px;
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
  text-align: right;
  @media (max-width: 900px) { display: none; }
`;
var Action = styled7.div`
  display: flex;
  justify-content: flex-end;
  min-width: 130px;
`;
var Running = styled7.button`
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.token.cyan};
  cursor: pointer;
`;
var Done = styled7.a`
  color: ${({ theme }) => theme.token.purple};
`;
var DoneButton = styled7(Running)`
  color: ${({ theme }) => theme.token.purple};
`;
var SparkWrap = styled7.div`
  @media (max-width: 900px) { display: none; }
`;
var Compact = styled7.div`
  display: inline-flex;
`;
var toTypeAndMessage = (title) => {
  const at = title.indexOf(": ");
  return at > 0 && at < 60 ? { type: title.slice(0, at), message: title.slice(at + 2) } : { type: title, message: "" };
};
var RowAction = ({ ctx, issue, run, skills, defaultSkill, busy, onTask, onSkill }) => {
  if (run?.state === "running") {
    const open = () => ctx.openRun?.(run.id);
    return /* @__PURE__ */ jsxs7(
      Running,
      {
        type: "button",
        disabled: !ctx.openRun,
        title: run.title,
        onClick: open,
        children: [
          "\u25CF ",
          run.title.slice(0, 24),
          " \u2192"
        ]
      }
    );
  }
  if (run?.state === "done") {
    const label = `\u2713 ${run.title.slice(0, 18)}${run.prUrl ? " \xB7 PR" : ""} \u2192`;
    if (run.prUrl) return /* @__PURE__ */ jsx7(
      Done,
      {
        href: run.prUrl,
        target: "_blank",
        rel: "noreferrer",
        children: label
      }
    );
    const open = () => ctx.openRun?.(run.id);
    return /* @__PURE__ */ jsx7(
      DoneButton,
      {
        type: "button",
        disabled: !ctx.openRun,
        onClick: open,
        children: label
      }
    );
  }
  const canSkill = !!ctx.runSkill;
  const main = defaultSkill && canSkill ? () => onSkill(defaultSkill) : onTask;
  const mainLabel = defaultSkill && canSkill ? `\u25B6 ${defaultSkill}` : "\u25B6 task";
  return /* @__PURE__ */ jsxs7(Compact, { children: [
    /* @__PURE__ */ jsx7(Tooltip3, { title: ctx.newTask || defaultSkill && canSkill ? void 0 : "Starting a task needs a newer Agent Crew", children: /* @__PURE__ */ jsx7(
      Button4,
      {
        size: "small",
        loading: busy,
        disabled: !ctx.newTask && !(defaultSkill && canSkill),
        onClick: main,
        children: mainLabel
      }
    ) }),
    /* @__PURE__ */ jsx7(
      SkillDropdown,
      {
        skills,
        enabled: canSkill,
        onPick: onSkill,
        children: ({ disabled }) => /* @__PURE__ */ jsx7(
          Button4,
          {
            size: "small",
            disabled,
            "aria-label": `Run a skill on ${issue.shortId}`,
            children: "\u25BE"
          }
        )
      }
    )
  ] });
};
var SentryRow = ({ ctx, issue, selected, checked, run, skills, defaultSkill, busy, onOpen, onCheck, onTask, onSkill }) => {
  const { type, message: message2 } = toTypeAndMessage(issue.title);
  return /* @__PURE__ */ jsxs7(
    Row,
    {
      $selected: selected,
      onClick: onOpen,
      children: [
        /* @__PURE__ */ jsx7(
          Checkbox2,
          {
            checked,
            "aria-label": `Select ${issue.shortId}`,
            onClick: (e) => e.stopPropagation(),
            onChange: (e) => onCheck(e.target.checked)
          }
        ),
        /* @__PURE__ */ jsx7(LevelBar, { $level: issue.level }),
        /* @__PURE__ */ jsxs7(Main, { children: [
          /* @__PURE__ */ jsxs7(Line2, { children: [
            /* @__PURE__ */ jsx7(Type, { children: type }),
            message2 && /* @__PURE__ */ jsx7(Muted3, { children: message2 })
          ] }),
          /* @__PURE__ */ jsxs7(Line2, { children: [
            /* @__PURE__ */ jsx7(Muted3, { children: issue.shortId }),
            issue.culprit && /* @__PURE__ */ jsx7(Muted3, { children: issue.culprit }),
            /* @__PURE__ */ jsx7(IssueFlags, { issue }),
            issue.level === "fatal" && /* @__PURE__ */ jsx7(Chip, { children: "fatal" })
          ] })
        ] }),
        /* @__PURE__ */ jsx7(SparkWrap, { children: /* @__PURE__ */ jsx7(
          Spark,
          {
            values: issue.stats,
            label: `Events over ${issue.statsKey || "the period"}`
          }
        ) }),
        /* @__PURE__ */ jsxs7(Counts, { children: [
          /* @__PURE__ */ jsxs7("span", { children: [
            issue.count.toLocaleString(),
            " events \xB7 ",
            issue.userCount.toLocaleString(),
            " users"
          ] }),
          /* @__PURE__ */ jsx7("span", { children: timeAgo(issue.lastSeen) })
        ] }),
        /* @__PURE__ */ jsx7(Action, { onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ jsx7(
          RowAction,
          {
            ctx,
            issue,
            run,
            skills,
            defaultSkill,
            busy,
            onTask,
            onSkill
          }
        ) })
      ]
    }
  );
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentrySkillConfirm.tsx
const __shared_react_26 = globalThis.__AGENT_CREW__.shared["react"];
const { useEffect: useEffect3, useState: useState4 } = __shared_react_26;
const __shared_antd_27 = globalThis.__AGENT_CREW__.shared["antd"];
const { Checkbox: Checkbox3, Input: Input2, Modal } = __shared_antd_27;
const __shared_styled_components_28 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled8 = __shared_styled_components_28.default ?? __shared_styled_components_28;
const __shared_react_jsx_runtime_29 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx8, jsxs: jsxs8 } = __shared_react_jsx_runtime_29;
var Field = styled8.label`
  display: grid;
  gap: 4px;
  margin-top: 12px;
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
var Summary = styled8.div`
  padding: 8px;
  border-radius: ${({ theme }) => theme.token.borderRadius}px;
  background: ${({ theme }) => theme.token.colorFillQuaternary};
  color: ${({ theme }) => theme.token.colorText};
  word-break: break-word;
`;
var Note = styled8.div`
  margin-top: 12px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 12px;
`;
var Warn = styled8.span`
  color: ${({ theme }) => theme.token.colorWarning};
`;
var SkillConfirm = ({ skill, summary, arg, repo, defaultFor, onCancel, onRun }) => {
  const [argText, setArgText] = useState4(arg ?? "");
  const [repoText, setRepoText] = useState4(repo);
  const [makeDefault, setMakeDefault] = useState4(false);
  useEffect3(() => {
    setArgText(arg ?? "");
    setRepoText(repo);
    setMakeDefault(false);
  }, [skill, arg, repo]);
  const missingRepo = !repoText.trim();
  const canRun = !missingRepo && (arg === null || !!argText.trim());
  const run = () => {
    if (canRun) onRun({ arg: argText.trim(), repo: repoText.trim(), makeDefault });
  };
  const handleKey = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run();
  };
  return /* @__PURE__ */ jsx8(
    Modal,
    {
      open: true,
      title: `Run ${skill}`,
      okText: "run skill \u2318\u21B5",
      okButtonProps: { disabled: !canRun },
      onOk: run,
      onCancel,
      destroyOnHidden: true,
      children: /* @__PURE__ */ jsxs8(
        "div",
        {
          role: "presentation",
          onKeyDown: handleKey,
          children: [
            /* @__PURE__ */ jsx8(Summary, { children: summary }),
            arg !== null && /* @__PURE__ */ jsxs8(Field, { children: [
              "argument",
              /* @__PURE__ */ jsx8(
                Input2,
                {
                  value: argText,
                  onChange: (e) => setArgText(e.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxs8(Field, { children: [
              "repo ",
              missingRepo && /* @__PURE__ */ jsx8(Warn, { children: "no repository is mapped for this project: enter one (or set it in Settings \u2192 Plugins \u2192 Sentry)" }),
              /* @__PURE__ */ jsx8(
                Input2,
                {
                  value: repoText,
                  placeholder: "/Users/me/project",
                  onChange: (e) => setRepoText(e.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxs8(Field, { children: [
              "model",
              /* @__PURE__ */ jsx8(
                Input2,
                {
                  value: "the skill's default",
                  disabled: true
                }
              )
            ] }),
            defaultFor && /* @__PURE__ */ jsx8(Field, { children: /* @__PURE__ */ jsxs8(
              Checkbox3,
              {
                checked: makeDefault,
                onChange: (e) => setMakeDefault(e.target.checked),
                children: [
                  "use this skill as the default for ",
                  defaultFor,
                  " (\u25B6 runs it)"
                ]
              }
            ) }),
            /* @__PURE__ */ jsx8(Note, { children: "runs in its own worktree \xB7 shows up in Run" })
          ]
        }
      )
    }
  );
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryStates.tsx
const __shared_antd_30 = globalThis.__AGENT_CREW__.shared["antd"];
const { Alert: Alert2, Button: Button5, Skeleton: Skeleton2 } = __shared_antd_30;
const __shared_styled_components_31 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled9 = __shared_styled_components_31.default ?? __shared_styled_components_31;
const __shared_react_jsx_runtime_32 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment: Fragment4, jsx: jsx9, jsxs: jsxs9 } = __shared_react_jsx_runtime_32;
var Box = styled9.div`
  display: grid;
  gap: 8px;
  justify-items: start;
  padding: 24px;
  border: 1px dashed ${({ theme }) => theme.token.colorBorder};
  border-radius: ${({ theme }) => theme.token.borderRadiusLG}px;
`;
var Muted4 = styled9.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;
var Actions = styled9.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;
var Code2 = styled9.code`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;
var SetupState = ({ reason }) => /* @__PURE__ */ jsxs9(Box, { children: [
  /* @__PURE__ */ jsx9("strong", { children: "Connect Sentry to see your errors here" }),
  reason && /* @__PURE__ */ jsx9(Muted4, { children: reason }),
  /* @__PURE__ */ jsx9(Muted4, { children: "In Settings \u2192 Plugins \u2192 Sentry, fill in:" }),
  /* @__PURE__ */ jsxs9("ul", { children: [
    /* @__PURE__ */ jsx9("li", { children: "Sentry base URL and Organization slug" }),
    /* @__PURE__ */ jsxs9("li", { children: [
      "Auth token with the ",
      /* @__PURE__ */ jsx9(Code2, { children: "event:read" }),
      ", ",
      /* @__PURE__ */ jsx9(Code2, { children: "project:read" }),
      " and ",
      /* @__PURE__ */ jsx9(Code2, { children: "org:read" }),
      " scopes"
    ] }),
    /* @__PURE__ */ jsx9("li", { children: "Default project (optional) and Project \u2192 repository, so tasks and skills know where to run" })
  ] }),
  /* @__PURE__ */ jsx9(Muted4, { children: "The token is stored on this machine and never sent to the browser." })
] });
var LoadingRows = () => /* @__PURE__ */ jsx9(Box, { children: /* @__PURE__ */ jsx9(
  Skeleton2,
  {
    active: true,
    paragraph: { rows: 4 }
  }
) });
var MESSAGES = {
  token: "Sentry rejected the token (401). Create a new one and save it in Settings \u2192 Plugins \u2192 Sentry.",
  scope: "The token is missing a scope.",
  unreachable: "Sentry cannot be reached.",
  other: "Sentry could not be read."
};
var FailureAlert = ({ message: message2, lastLoaded, onRetry }) => {
  const kind = toFailureKind(message2);
  return /* @__PURE__ */ jsx9(
    Alert2,
    {
      type: "error",
      showIcon: true,
      message: MESSAGES[kind],
      description: /* @__PURE__ */ jsxs9(Fragment4, { children: [
        /* @__PURE__ */ jsx9("div", { children: message2 }),
        kind === "unreachable" && /* @__PURE__ */ jsxs9("div", { children: [
          lastLoaded ? `Showing the last loaded list from ${timeAgo(new Date(lastLoaded).toISOString())}. ` : "",
          "Check the base URL in Settings \u2192 Plugins \u2192 Sentry."
        ] })
      ] }),
      action: /* @__PURE__ */ jsx9(
        Button5,
        {
          size: "small",
          onClick: onRetry,
          children: "retry"
        }
      )
    }
  );
};
var EmptyState = ({ project, period, seenIn7d, onSevenDays, onAllProjects }) => /* @__PURE__ */ jsxs9(Box, { children: [
  /* @__PURE__ */ jsxs9("strong", { children: [
    "No unresolved errors in ",
    project ?? "any project",
    " in the last ",
    period
  ] }),
  !!seenIn7d && period !== "7d" && /* @__PURE__ */ jsxs9(Muted4, { children: [
    seenIn7d,
    " were seen in the last 7 days."
  ] }),
  /* @__PURE__ */ jsxs9(Actions, { children: [
    period !== "7d" && /* @__PURE__ */ jsx9(
      Button5,
      {
        size: "small",
        onClick: onSevenDays,
        children: "show 7d"
      }
    ),
    project && /* @__PURE__ */ jsx9(
      Button5,
      {
        size: "small",
        onClick: onAllProjects,
        children: "all projects"
      }
    )
  ] })
] });

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/sentry.host.ts
var FALLBACK_SKILLS = [
  { name: "sentry-issue-triage", description: "Investigate one Sentry issue" },
  { name: "sentry-daily-triage", description: "Triage the unresolved issues of a project" }
];

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/sentry.prefs.ts
var KEY = "agent-crew.sentry.defaultSkill.";
var readDefaultSkill = (project) => {
  try {
    return globalThis.localStorage?.getItem(KEY + project.toLowerCase()) || void 0;
  } catch {
    return void 0;
  }
};
var writeDefaultSkill = (project, skill) => {
  try {
    globalThis.localStorage?.setItem(KEY + project.toLowerCase(), skill);
  } catch {
  }
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/SentryTab.tsx
const __shared_react_jsx_runtime_33 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx10, jsxs: jsxs10 } = __shared_react_jsx_runtime_33;
var MORE_ROWS = 20;
var TRIAGE_SKILL = "sentry-daily-triage";
var Page = styled10.div`
  display: grid;
  gap: 16px;
`;
var Header = styled10.header`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
`;
var Command = styled10.code`
  display: block;
  width: 100%;
  color: ${({ theme }) => theme.token.colorTextTertiary};
`;
var Title2 = styled10.h2`
  margin: 0;
  font-size: 16px;
`;
var Spacer = styled10.span`
  flex: 1;
`;
var Muted5 = styled10.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
var Body = styled10.div`
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  @media (max-width: 800px) { grid-template-columns: minmax(0, 1fr); }
`;
var Main2 = styled10.div`
  display: grid;
  gap: 12px;
  min-width: 0;
`;
var Toolbar = styled10.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;
var Search = styled10(Input3)`
  flex: 1 1 220px;
`;
var Bulk = styled10.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.token.colorPrimaryBorder};
  border-radius: ${({ theme }) => theme.token.borderRadius}px;
  background: ${({ theme }) => theme.token.colorPrimaryBg};
`;
var toParams = (f, extra = {}) => {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.environment) p.set("environment", f.environment);
  p.set("period", f.period);
  p.set("sort", f.sort);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  return p;
};
var toKey = (project) => project.toLowerCase();
var SentryTab = ({ ctx: baseCtx }) => {
  const ctx = baseCtx;
  const [status, setStatus] = useState5(null);
  const [projects, setProjects] = useState5([]);
  const [environments, setEnvironments] = useState5([]);
  const [envReady, setEnvReady] = useState5(false);
  const [project, setProject] = useState5();
  const [levels, setLevels] = useState5(DEFAULT_LEVELS);
  const [environment, setEnvironment] = useState5("");
  const [period, setPeriod] = useState5("24h");
  const [sort, setSort] = useState5("date");
  const [q, setQ] = useState5("");
  const [qDraft, setQDraft] = useState5("");
  const [issues, setIssues] = useState5([]);
  const [hits, setHits] = useState5({});
  const [cursors, setCursors] = useState5({});
  const [errors, setErrors] = useState5([]);
  const [truncated, setTruncated] = useState5(false);
  const [loading, setLoading] = useState5(false);
  const [failure, setFailure] = useState5(null);
  const [lastLoaded, setLastLoaded] = useState5();
  const [selected, setSelected] = useState5(null);
  const [checked, setChecked] = useState5([]);
  const [closed, setClosed] = useState5([]);
  const [shown, setShown] = useState5({});
  const [loadingMore, setLoadingMore] = useState5([]);
  const [runs, setRuns] = useState5({});
  const [skills, setSkills] = useState5(FALLBACK_SKILLS);
  const [pending, setPending] = useState5(null);
  const [launching, setLaunching] = useState5([]);
  const [seenIn7d, setSeenIn7d] = useState5();
  const request = useRef(0);
  const searchRef = useRef(null);
  const filters = useMemo(() => ({ q, environment, period, sort }), [q, environment, period, sort]);
  const ready = !!status?.configured;
  const load = useCallback(async () => {
    const mine = ++request.current;
    setLoading(true);
    setFailure(null);
    try {
      const r = await ctx.api(`/issues?${toParams(filters, { project })}`);
      if (mine !== request.current) return;
      setIssues(r.issues);
      setErrors(r.errors);
      setHits(r.hits);
      setCursors(r.cursors);
      setTruncated(r.truncated);
      setShown({});
      setLastLoaded(Date.now());
    } catch (e) {
      if (mine === request.current) {
        setErrors([]);
        setFailure(e.message);
      }
    } finally {
      if (mine === request.current) setLoading(false);
    }
  }, [ctx, filters, project]);
  const loadRuns = useCallback(() => {
    ctx.api("/runs").then((r) => setRuns(r.runs)).catch(() => void 0);
  }, [ctx]);
  useEffect4(() => {
    ctx.api("/status").then(setStatus).catch((e) => setStatus({ configured: false, error: e.message, organization: "", projects: [] }));
  }, [ctx]);
  useEffect4(() => {
    if (!ready) return;
    ctx.api("/environments").then((r) => {
      setEnvironments(r.environments);
      if (r.environments.includes("production")) setEnvironment("production");
    }).catch(() => void 0).finally(() => setEnvReady(true));
    loadRuns();
    ctx.listSkills?.().then((s) => {
      if (s.length) setSkills(s);
    }).catch(() => void 0);
    return ctx.on("runs-changed", loadRuns);
  }, [ready, ctx, loadRuns]);
  useEffect4(() => {
    if (ready && envReady) void load();
  }, [ready, envReady, load]);
  useEffect4(() => {
    if (!ready || !envReady) return;
    ctx.api(`/projects?${toParams(filters)}`).then((r) => setProjects(r.projects)).catch(() => setProjects([]));
  }, [ready, envReady, ctx, filters]);
  const filtered = useMemo(() => filterByLevels(issues, levels), [issues, levels]);
  const groups = useMemo(() => groupByProject(filtered, projects), [filtered, projects]);
  const empty = ready && envReady && !loading && !failure && !filtered.length;
  useEffect4(() => {
    setSeenIn7d(void 0);
    if (!empty || period === "7d") return;
    ctx.api(`/issues?${toParams({ ...filters, period: "7d" }, { project })}`).then((r) => setSeenIn7d(Object.values(r.hits).reduce((n, h) => n + h, 0) || r.issues.length)).catch(() => void 0);
  }, [empty, ctx, filters, period, project]);
  useEffect4(() => {
    const onKey = (e) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && !typing) setChecked([]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const repoFor = (slug) => toRepoForProject(status?.repos, slug);
  const defaultSkillFor = (slug) => readDefaultSkill(slug) ?? status?.skills?.[toKey(slug)];
  const markBusy = (key, on) => setLaunching((cur) => on ? [...cur, key] : cur.filter((k) => k !== key));
  const startTask = async (issue, event, note) => {
    if (!ctx.newTask) return;
    const key = `task:${issue.id}`;
    markBusy(key, true);
    try {
      let ev = event;
      let why = note;
      if (!ev && !why) {
        const r = await ctx.api(`/issue?ref=${encodeURIComponent(issue.id)}`).catch((e) => ({ event: void 0, eventError: e.message }));
        ev = r.event;
        why = r.eventError;
      }
      ctx.newTask(toDraftFromIssue(issue, ev, why, repoFor(issue.project.slug)));
    } finally {
      markBusy(key, false);
    }
  };
  const startBulkTask = () => {
    const picked = issues.filter((i) => checked.includes(i.id));
    const repos = new Set(picked.map((i) => repoFor(i.project.slug)));
    ctx.newTask?.(toDraftFromIssues(picked, repos.size === 1 ? [...repos][0] : void 0));
  };
  const execute = async (skill, issuesToRun, repo, projectSlug, arg) => {
    if (!ctx.runSkill) return;
    const keys = projectSlug ? [`triage:${projectSlug}`] : issuesToRun.map((i) => `skill:${i.id}`);
    keys.forEach((k) => markBusy(k, true));
    try {
      if (projectSlug) await ctx.runSkill(skill, arg || projectSlug, { link: { label: `triage:${projectSlug}` }, repo });
      else for (const i of issuesToRun) await ctx.runSkill(skill, issuesToRun.length === 1 && arg || i.url || i.shortId, { link: { label: i.shortId, url: i.url || void 0 }, repo });
      setChecked([]);
    } catch (e) {
      void message.error(`Could not run ${skill}: ${e.message}`);
    } finally {
      keys.forEach((k) => markBusy(k, false));
      setTimeout(loadRuns, 1e3);
    }
  };
  const handleSkill = (skill, picked, direct = false) => {
    const repo = repoFor(picked[0].project.slug);
    if (direct && repo) void execute(skill, picked, repo);
    else setPending({ skill, issues: picked });
  };
  const handleTriage = (slug) => setPending({ skill: status?.skills?.[toKey(slug)] ?? TRIAGE_SKILL, issues: [], project: slug });
  const loadMore = async (slug) => {
    const cursor = cursors[slug];
    if (!cursor || loadingMore.includes(slug)) return;
    setLoadingMore((cur) => [...cur, slug]);
    try {
      const r = await ctx.api(`/issues?${toParams(filters, { project: slug, cursor })}`);
      setIssues((cur) => [...cur, ...r.issues.filter((i) => !cur.some((c) => c.id === i.id))]);
      setCursors((cur) => {
        const next = { ...cur };
        if (r.nextCursor) next[slug] = r.nextCursor;
        else delete next[slug];
        return next;
      });
    } catch (e) {
      void message.error(e.message);
    } finally {
      setLoadingMore((cur) => cur.filter((s) => s !== slug));
    }
  };
  const showMore = (slug, loaded) => {
    const current = shown[slug] ?? ROWS_SHOWN;
    if (current < loaded) setShown((cur) => ({ ...cur, [slug]: current + MORE_ROWS }));
    else void loadMore(slug).then(() => setShown((cur) => ({ ...cur, [slug]: current + MORE_ROWS })));
  };
  const toggleChecked = (id, on) => setChecked((cur) => on ? [...cur, id] : cur.filter((c) => c !== id));
  const toggleGroup = (slug) => setClosed((cur) => cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]);
  const commitSearch = () => setQ(qDraft.trim());
  if (!status) return null;
  if (!status.configured) return /* @__PURE__ */ jsx10(SetupState, { reason: status.error });
  const unresolved = projects.reduce((n, p) => n + (p.unresolved ?? 0), 0) || Object.values(hits).reduce((n, h) => n + h, 0);
  const host = status.baseUrl ? new URL(status.baseUrl).host : "";
  const selectedIssue = issues.find((i) => i.id === selected);
  const pickedIssues = issues.filter((i) => checked.includes(i.id));
  const confirmRepo = pending ? pending.project ? repoFor(pending.project) : [...new Set(pending.issues.map((i) => repoFor(i.project.slug) ?? ""))].length === 1 ? repoFor(pending.issues[0].project.slug) : void 0 : void 0;
  const confirmProjects = pending ? [...new Set(pending.issues.map((i) => i.project.slug))] : [];
  const handleRun = (v) => {
    if (!pending) return;
    if (v.makeDefault && confirmProjects.length === 1) writeDefaultSkill(confirmProjects[0], pending.skill);
    void execute(pending.skill, pending.issues, v.repo, pending.project, v.arg);
    setPending(null);
  };
  return /* @__PURE__ */ jsxs10(Page, { children: [
    /* @__PURE__ */ jsxs10(Header, { children: [
      /* @__PURE__ */ jsxs10(Command, { children: [
        "$ sentry issues --org ",
        status.organization,
        " --unresolved"
      ] }),
      /* @__PURE__ */ jsxs10(Title2, { children: [
        "Sentry. errors \xB7 ",
        unresolved,
        " unresolved \xB7 ",
        projects.length || status.projects.length,
        " projects"
      ] }),
      /* @__PURE__ */ jsx10(Spacer, {}),
      /* @__PURE__ */ jsxs10(Chip, { children: [
        status.organization,
        host ? ` \xB7 ${host}` : ""
      ] }),
      lastLoaded && /* @__PURE__ */ jsxs10(Muted5, { children: [
        "synced ",
        timeAgo(new Date(lastLoaded).toISOString())
      ] }),
      /* @__PURE__ */ jsx10(
        Button6,
        {
          size: "small",
          loading,
          onClick: () => void load(),
          children: "refresh"
        }
      ),
      /* @__PURE__ */ jsx10(
        Button6,
        {
          size: "small",
          href: `${status.baseUrl}/organizations/${status.organization}/issues/`,
          target: "_blank",
          rel: "noreferrer",
          children: "open in Sentry \u2197"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs10(Body, { children: [
      /* @__PURE__ */ jsx10(
        SentrySidebar,
        {
          projects,
          project,
          levels,
          issues,
          environment,
          environments,
          onProject: setProject,
          onLevels: setLevels,
          onEnvironment: setEnvironment
        }
      ),
      /* @__PURE__ */ jsxs10(Main2, { children: [
        /* @__PURE__ */ jsxs10(Toolbar, { children: [
          /* @__PURE__ */ jsx10(
            Search,
            {
              ref: searchRef,
              prefix: "is:unresolved",
              placeholder: "search (press / to focus)",
              allowClear: true,
              value: qDraft,
              onChange: (e) => setQDraft(e.target.value),
              onPressEnter: commitSearch,
              onBlur: commitSearch
            }
          ),
          /* @__PURE__ */ jsx10(
            Segmented,
            {
              size: "small",
              value: period,
              options: [...PERIOD_OPTIONS],
              onChange: (v) => setPeriod(String(v))
            }
          ),
          /* @__PURE__ */ jsx10(
            Select2,
            {
              size: "small",
              value: sort,
              options: SORT_OPTIONS.map((o) => ({ value: o.value, label: `sort: ${o.label}` })),
              onChange: setSort
            }
          )
        ] }),
        !!checked.length && /* @__PURE__ */ jsxs10(Bulk, { children: [
          /* @__PURE__ */ jsxs10("strong", { children: [
            checked.length,
            " selected"
          ] }),
          /* @__PURE__ */ jsx10(
            SkillDropdown,
            {
              skills,
              enabled: !!ctx.runSkill,
              onPick: (s) => setPending({ skill: s, issues: pickedIssues }),
              children: ({ disabled }) => /* @__PURE__ */ jsxs10(
                Button6,
                {
                  size: "small",
                  disabled,
                  children: [
                    "run skill on ",
                    checked.length,
                    " \u25BE"
                  ]
                }
              )
            }
          ),
          /* @__PURE__ */ jsxs10(
            Button6,
            {
              size: "small",
              disabled: !ctx.newTask,
              onClick: startBulkTask,
              children: [
                "one task for ",
                checked.length
              ]
            }
          ),
          /* @__PURE__ */ jsx10(
            Button6,
            {
              size: "small",
              type: "text",
              onClick: () => setChecked([]),
              children: "esc"
            }
          )
        ] }),
        failure && /* @__PURE__ */ jsx10(
          FailureAlert,
          {
            message: failure,
            lastLoaded,
            onRetry: () => void load()
          }
        ),
        errors.map((e) => /* @__PURE__ */ jsx10(
          Alert3,
          {
            type: "warning",
            showIcon: true,
            message: `${e.project}: ${e.message}`
          },
          e.project
        )),
        truncated && /* @__PURE__ */ jsx10(
          Alert3,
          {
            type: "info",
            showIcon: true,
            message: "Some projects have more issues than shown. Pick a project, or use + show more in its section."
          }
        ),
        loading && !issues.length && /* @__PURE__ */ jsx10(LoadingRows, {}),
        empty && /* @__PURE__ */ jsx10(
          EmptyState,
          {
            project,
            period,
            seenIn7d,
            onSevenDays: () => setPeriod("7d"),
            onAllProjects: () => setProject(void 0)
          }
        ),
        groups.map((g) => {
          const visible = shown[g.slug] ?? (project ? 25 : ROWS_SHOWN);
          const rows = g.issues.slice(0, visible);
          const total = hits[g.slug] ?? g.issues.length;
          const triageKey = `triage:${g.slug}`;
          const triageRun = runs[triageKey];
          const canTriage = !!ctx.runSkill && triageRun?.state !== "running";
          return /* @__PURE__ */ jsx10(
            SentryGroup,
            {
              group: g,
              environment,
              hits: total,
              open: !closed.includes(g.slug),
              hidden: Math.max(0, total - rows.length),
              loadingMore: loadingMore.includes(g.slug),
              triage: {
                enabled: canTriage && !launching.includes(triageKey),
                busy: launching.includes(triageKey) || triageRun?.state === "running",
                reason: ctx.runSkill ? triageRun?.state === "running" ? "Triage is already running for this project" : void 0 : "Running a skill needs a newer Agent Crew"
              },
              onToggle: () => toggleGroup(g.slug),
              onMore: () => showMore(g.slug, g.issues.length),
              onTriage: () => handleTriage(g.slug),
              children: rows.map((i) => /* @__PURE__ */ jsx10(
                SentryRow,
                {
                  ctx,
                  issue: i,
                  selected: selected === i.id,
                  checked: checked.includes(i.id),
                  run: runs[i.shortId],
                  skills,
                  defaultSkill: defaultSkillFor(i.project.slug),
                  busy: launching.includes(`task:${i.id}`) || launching.includes(`skill:${i.id}`),
                  onOpen: () => setSelected(i.id),
                  onCheck: (on) => toggleChecked(i.id, on),
                  onTask: () => void startTask(i),
                  onSkill: (s) => handleSkill(s, [i], s === defaultSkillFor(i.project.slug))
                },
                i.id
              ))
            },
            g.slug
          );
        })
      ] })
    ] }),
    /* @__PURE__ */ jsx10(
      Drawer,
      {
        open: !!selectedIssue,
        onClose: () => setSelected(null),
        width: "min(720px, 100vw)",
        destroyOnHidden: true,
        title: selectedIssue?.shortId ?? "Issue",
        children: selectedIssue && /* @__PURE__ */ jsx10(
          SentryDetail,
          {
            ctx,
            issue: selectedIssue,
            skills,
            onTask: (i, ev, note) => void startTask(i, ev, note),
            onSkill: (s, i) => handleSkill(s, [i])
          }
        )
      }
    ),
    pending && /* @__PURE__ */ jsx10(
      SkillConfirm,
      {
        skill: pending.skill,
        summary: pending.project ? `All unresolved errors of ${pending.project}` : pending.issues.map((i) => `${i.shortId}: ${i.title}`).join("\n"),
        arg: pending.project ? pending.project : pending.issues.length === 1 ? pending.issues[0].url || pending.issues[0].shortId : null,
        repo: confirmRepo ?? "",
        defaultFor: confirmProjects.length === 1 && !pending.project ? confirmProjects[0] : null,
        onCancel: () => setPending(null),
        onRun: handleRun
      }
    )
  ] });
};

// ../../.agent-crew/worktrees/agent-crew-plugin-sentry-20261124-d5c1e7/src/web.tsx
var web_default = defineWebPlugin({ Tab: SentryTab, NewTask: SentryNewTask });
export {
  web_default as default
};
