// node_modules/@comobytes/agent-crew-sdk/dist/web.js
var defineWebPlugin = (definition) => definition;

// src/SentryNewTask.tsx
const __shared_react_0 = globalThis.__AGENT_CREW__.shared["react"];
const { useEffect, useState } = __shared_react_0;
const __shared_antd_1 = globalThis.__AGENT_CREW__.shared["antd"];
const { AutoComplete, Flex, Tag, Typography } = __shared_antd_1;
const __shared_styled_components_2 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled3 = __shared_styled_components_2.default ?? __shared_styled_components_2;

// node_modules/@comobytes/agent-crew-ui/dist/components/Button.js
const __shared_react_jsx_runtime_3 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment: _Fragment, jsx: _jsx2, jsxs: _jsxs } = __shared_react_jsx_runtime_3;
const __shared_react_4 = globalThis.__AGENT_CREW__.shared["react"];
const { forwardRef } = __shared_react_4;
const __shared_antd_5 = globalThis.__AGENT_CREW__.shared["antd"];
const { Button: AntButton } = __shared_antd_5;
const __shared_styled_components_6 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { css, styled: styled2 } = __shared_styled_components_6;

// node_modules/@comobytes/agent-crew-ui/dist/theme/palettes.js
var PALETTES = {
  dark: {
    bg: "#0a0c0b",
    panel: "#101412",
    line: "#1f2722",
    lineSoft: "#1c2420",
    text: "#e6f0ea",
    text2: "#a9b8af",
    muted: "#85948b",
    primary: "#3df58a",
    ok: "#3df58a",
    warn: "#ffb547",
    bad: "#ff6b6b",
    link: "#5ce1e6",
    blue: "#6e9bff",
    violet: "#c792ea",
    onPrimary: "#04140a",
    inset: "#0c0f0d",
    control: "#0f1311",
    panelActive: "#13201a",
    panelRaised: "#1a231e",
    lineStrong: "#263029",
    controlLine: "#5c6e63",
    gutter: "#7e8d84",
    editorBg: "#0c0f0d",
    selectBg: "rgba(61, 245, 138, 0.18)",
    commentBg: "rgba(255, 181, 71, 0.12)",
    tintAccentBg: "#13201a",
    tintAccentLine: "#1f3a2a",
    tintBlueBg: "#141c2e",
    tintBlueLine: "#24345a",
    tintVioletBg: "#21182a",
    tintVioletLine: "#3a2a4a",
    tintAmberBg: "#241c0c",
    tintAmberLine: "#4a3814",
    tintCyanBg: "#0f2023",
    tintCyanLine: "#1b3a3e",
    tintRedBg: "#241214",
    tintRedLine: "#4a2326",
    tintInternalFg: "#8fb0ff",
    tintInternalBg: "#1a1f2b",
    tintInternalLine: "#2a3550"
  },
  light: {
    bg: "#f2f5f0",
    panel: "#fbfdf9",
    line: "#cbd6c7",
    lineSoft: "#dde5da",
    text: "#14211a",
    text2: "#4a6154",
    muted: "#51685a",
    primary: "#08703a",
    ok: "#08703a",
    warn: "#864f06",
    bad: "#b02a38",
    link: "#09646d",
    blue: "#2755c4",
    violet: "#7c3ba8",
    onPrimary: "#ffffff",
    inset: "#eef3ec",
    control: "#f6f9f4",
    panelActive: "#def0e4",
    panelRaised: "#e8eee5",
    lineStrong: "#a9b7a9",
    controlLine: "#738775",
    gutter: "#53685b",
    editorBg: "#f9fcf7",
    selectBg: "rgba(8, 112, 58, 0.20)",
    commentBg: "rgba(134, 79, 6, 0.12)",
    tintAccentBg: "#def0e4",
    tintAccentLine: "#b8dec7",
    tintBlueBg: "#e3eaf5",
    tintBlueLine: "#c2d2f0",
    tintVioletBg: "#ede7f1",
    tintVioletLine: "#dbcae7",
    tintAmberBg: "#f1ebdc",
    tintAmberLine: "#e4d2b6",
    tintCyanBg: "#deeeec",
    tintCyanLine: "#b8dada",
    tintRedBg: "#f6e4e3",
    tintRedLine: "#e8c3c4",
    tintInternalFg: "#32529f",
    tintInternalBg: "#e6ebf5",
    tintInternalLine: "#c8d4ec"
  }
};

// node_modules/@comobytes/agent-crew-ui/dist/theme/tokens.js
var MONO = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
var FALLBACKS = {
  onPrimary: "bg",
  controlLine: "muted",
  tintRedBg: "panel",
  tintRedLine: "bad"
};
var reference = (key) => {
  const other = FALLBACKS[key];
  return other ? `var(--ac-${key}, var(--ac-${other}))` : `var(--ac-${key})`;
};
var COLOR = Object.fromEntries(Object.keys(PALETTES.dark).map((k) => [k, reference(k)]));
var RADIUS = {
  chip: "var(--ac-radius-chip, 3px)",
  line: "var(--ac-radius-line, 4px)",
  control: "var(--ac-radius, 6px)",
  card: "var(--ac-radius-card, 8px)",
  modal: "var(--ac-radius-modal, 10px)",
  pill: "999px",
  round: "50%"
};

// node_modules/@comobytes/agent-crew-ui/dist/components/Kbd.js
const __shared_react_jsx_runtime_7 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx } = __shared_react_jsx_runtime_7;
const __shared_styled_components_8 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled } = __shared_styled_components_8;
var Key = styled.kbd`
  display: inline-block;
  padding: 0 4px;
  border: 1px solid currentColor;
  border-radius: ${RADIUS.chip};
  font: inherit;
  font-size: 10px;
  line-height: 14px;
`;
var Kbd = ({ children, className }) => _jsx(Key, { className, children });

// node_modules/@comobytes/agent-crew-ui/dist/components/Button.js
var tinted = (fg, bg, line) => css`
  &.ant-btn.ant-btn:not(:disabled) { color: ${fg}; background: ${bg}; border-color: ${line}; }
  &.ant-btn.ant-btn:not(:disabled):hover { color: ${fg}; border-color: ${fg}; }
`;
var KINDS = {
  outline: tinted(COLOR.primary, "transparent", COLOR.primary),
  danger: tinted(COLOR.bad, COLOR.tintRedBg, COLOR.tintRedLine),
  amber: tinted(COLOR.warn, COLOR.tintAmberBg, COLOR.tintAmberLine),
  link: css`&.ant-btn.ant-btn:not(:disabled) { color: ${COLOR.link}; }`
};
var Styled = styled2(AntButton)`
  ${({ $kind }) => KINDS[$kind]}
  &.ant-btn.ant-btn:focus-visible { outline: 2px solid ${COLOR.primary}; outline-offset: 2px; }
  ${({ $busy }) => $busy && css`&.ant-btn.ant-btn { opacity: 0.6; cursor: progress; }`}
`;
var TYPE = { primary: "primary", link: "link", text: "text" };
var Button = forwardRef(({ kind = "default", shortcut, busy = false, onClick, children, ...rest }, ref) => {
  const handleClick = (e) => {
    if (busy) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };
  return _jsxs(Styled, { ...rest, ref, type: TYPE[kind], autoInsertSpace: false, $kind: kind, $busy: busy, "aria-busy": busy || void 0, "aria-disabled": busy || void 0, onClick: handleClick, children: [children, shortcut && _jsxs(_Fragment, { children: [" ", _jsx2(Kbd, { children: shortcut })] })] });
});
Button.displayName = "Button";

// src/sentry.mappers.ts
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
var toSkillTaskFromIssue = (i, event, note) => ({
  title: `${i.shortId}: ${i.title}`.slice(0, 200),
  problem: toTextFromIssue(i, event, note, MAX_DRAFT),
  link: { label: i.shortId, url: i.url || void 0 }
});
var toTriageTaskFromProject = (slug, issues, total) => ({
  title: `Triage Sentry errors of ${slug}`,
  problem: cut(
    `Triage the unresolved Sentry errors of the project ${slug}. ${issues.length} of ${Math.max(total, issues.length)} are listed below.

${issues.map((i) => toHeaderFromIssue(i).join("\n")).join("\n\n")}`,
    MAX_DRAFT,
    "cut"
  ),
  link: { label: `triage:${slug}` }
});
var toSkillOptions = (skill, repo) => ({ mode: "interactive", skill, repos: [{ path: repo, primary: true }] });

// src/SentryNewTask.tsx
const __shared_react_jsx_runtime_9 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx, jsxs } = __shared_react_jsx_runtime_9;
var Block = styled3.div`
  margin-bottom: 12px;
`;
var Fill = styled3.div`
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
        const r2 = await ctx.api("/issues?period=14d").catch((e) => {
          setError(e.message);
          return null;
        });
        setList(r2?.issues ?? []);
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
          busy,
          disabled: !text.trim(),
          onClick: () => void load(text.trim()),
          children: "Load"
        }
      )
    ] }),
    error && /* @__PURE__ */ jsx(Typography.Text, { type: "secondary", children: error })
  ] });
};

// src/SentryTab.tsx
const __shared_react_10 = globalThis.__AGENT_CREW__.shared["react"];
const { useCallback, useEffect: useEffect5, useMemo: useMemo2, useRef: useRef3, useState: useState5 } = __shared_react_10;
const __shared_antd_11 = globalThis.__AGENT_CREW__.shared["antd"];
const { Drawer, Segmented, Select } = __shared_antd_11;
const __shared_styled_components_12 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled25 = __shared_styled_components_12.default ?? __shared_styled_components_12;

// node_modules/@ant-design/icons/es/components/Context.js
const __shared_react_13 = globalThis.__AGENT_CREW__.shared["react"];
const { createContext } = __shared_react_13;
var IconContext = /* @__PURE__ */ createContext({});
var Context_default = IconContext;

// node_modules/@ant-design/icons/es/components/AntdIconLight.js
const __shared_react_14 = globalThis.__AGENT_CREW__.shared["react"];
const React3 = __shared_react_14;

// node_modules/clsx/dist/clsx.mjs
function r(e) {
  var t, f, n = "";
  if ("string" == typeof e || "number" == typeof e) n += e;
  else if ("object" == typeof e) if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
  } else for (f in e) e[f] && (n && (n += " "), n += f);
  return n;
}
function clsx() {
  for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
  return n;
}

// node_modules/@ant-design/icons/es/components/IconBase.js
const __shared_react_15 = globalThis.__AGENT_CREW__.shared["react"];
const React2 = __shared_react_15;

// node_modules/@ant-design/icons/es/renderUtils.js
const __shared_react_16 = globalThis.__AGENT_CREW__.shared["react"];
const React = __shared_react_16.default ?? __shared_react_16;
const { useContext, useEffect: useEffect2 } = __shared_react_16;

// node_modules/@ant-design/icons/es/cssUtils.js
var APPEND_ORDER = "data-rc-order";
var APPEND_PRIORITY = "data-rc-priority";
var MARK_KEY = "rc-util-key";
var containerCache = /* @__PURE__ */ new Map();
function canUseDom() {
  return !!(typeof window !== "undefined" && window.document && window.document.createElement);
}
function contains(root, node) {
  if (!root || !node) {
    return false;
  }
  if (root.contains) {
    return root.contains(node);
  }
  let current = node;
  while (current) {
    if (current === root) {
      return true;
    }
    current = current.parentNode;
  }
  return false;
}
function getMark({
  mark
} = {}) {
  if (mark) {
    return mark.startsWith("data-") ? mark : `data-${mark}`;
  }
  return MARK_KEY;
}
function getContainer(option) {
  if (option.attachTo) {
    return option.attachTo;
  }
  const head = document.querySelector("head");
  return head || document.body;
}
function getOrder(prepend) {
  if (prepend === "queue") {
    return "prependQueue";
  }
  return prepend ? "prepend" : "append";
}
function findStyles(container) {
  return Array.from((containerCache.get(container) || container).children).filter((node) => node.tagName === "STYLE");
}
function injectCSS(css5, option = {}) {
  if (!canUseDom()) {
    return null;
  }
  const {
    csp,
    prepend,
    priority = 0
  } = option;
  const mergedOrder = getOrder(prepend);
  const isPrependQueue = mergedOrder === "prependQueue";
  const styleNode = document.createElement("style");
  styleNode.setAttribute(APPEND_ORDER, mergedOrder);
  if (isPrependQueue && priority) {
    styleNode.setAttribute(APPEND_PRIORITY, `${priority}`);
  }
  if (csp?.nonce) {
    styleNode.nonce = csp.nonce;
  }
  styleNode.innerHTML = css5;
  const container = getContainer(option);
  const {
    firstChild
  } = container;
  if (prepend) {
    if (isPrependQueue) {
      const existStyle = (option.styles || findStyles(container)).filter((node) => {
        if (!["prepend", "prependQueue"].includes(node.getAttribute(APPEND_ORDER))) {
          return false;
        }
        const nodePriority = Number(node.getAttribute(APPEND_PRIORITY) || 0);
        return priority >= nodePriority;
      });
      if (existStyle.length) {
        container.insertBefore(styleNode, existStyle[existStyle.length - 1].nextSibling);
        return styleNode;
      }
    }
    container.insertBefore(styleNode, firstChild);
  } else {
    container.appendChild(styleNode);
  }
  return styleNode;
}
function findExistNode(key, option = {}) {
  let {
    styles
  } = option;
  styles ||= findStyles(getContainer(option));
  return styles.find((node) => node.getAttribute(getMark(option)) === key);
}
function syncRealContainer(container, option) {
  const cachedRealContainer = containerCache.get(container);
  if (!cachedRealContainer || !contains(document, cachedRealContainer)) {
    const placeholderStyle = injectCSS("", option);
    if (!placeholderStyle) {
      return;
    }
    const {
      parentNode
    } = placeholderStyle;
    containerCache.set(container, parentNode);
    container.removeChild(placeholderStyle);
  }
}
function updateCSS(css5, key, originOption = {}) {
  if (!canUseDom()) {
    return null;
  }
  const container = getContainer(originOption);
  const styles = findStyles(container);
  const option = {
    ...originOption,
    styles
  };
  syncRealContainer(container, option);
  const existNode = findExistNode(key, option);
  if (existNode) {
    if (option.csp?.nonce && existNode.nonce !== option.csp.nonce) {
      existNode.nonce = option.csp.nonce;
    }
    if (existNode.innerHTML !== css5) {
      existNode.innerHTML = css5;
    }
    return existNode;
  }
  const newNode = injectCSS(css5, option);
  newNode?.setAttribute(getMark(option), key);
  return newNode;
}
function getRoot(ele) {
  return ele?.getRootNode?.();
}
function getShadowRoot(ele) {
  const root = getRoot(ele);
  return typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot ? root : null;
}
var warned = {};
function warningOnce(valid, message) {
  if (valid || warned[message]) {
    return;
  }
  if (typeof console !== "undefined") {
    console.error(`Warning: ${message}`);
  }
  warned[message] = true;
}

// node_modules/@ant-design/icons/es/renderUtils.js
function camelCase(input) {
  return input.replace(/-(.)/g, (match, g) => g.toUpperCase());
}
function warning(valid, message) {
  warningOnce(valid, `[@ant-design/icons] ${message}`);
}
function isIconDefinition(target) {
  return target !== null && typeof target === "object" && typeof target.name === "string" && typeof target.theme === "string" && (typeof target.icon === "object" || typeof target.icon === "function");
}
function normalizeAttrs(attrs = {}) {
  return Object.keys(attrs).reduce((acc, key) => {
    const val = attrs[key];
    switch (key) {
      case "class":
        acc.className = val;
        delete acc.class;
        break;
      default:
        delete acc[key];
        acc[camelCase(key)] = val;
    }
    return acc;
  }, {});
}
function generate(node, key, rootProps) {
  if (!rootProps) {
    return /* @__PURE__ */ React.createElement(node.tag, {
      key,
      ...normalizeAttrs(node.attrs)
    }, (node.children || []).map((child, index) => generate(child, `${key}-${node.tag}-${index}`)));
  }
  return /* @__PURE__ */ React.createElement(node.tag, {
    key,
    ...normalizeAttrs(node.attrs),
    ...rootProps
  }, (node.children || []).map((child, index) => generate(child, `${key}-${node.tag}-${index}`)));
}
var iconStyles = `
.anticon {
  display: inline-flex;
  align-items: center;
  color: inherit;
  font-style: normal;
  line-height: 0;
  text-align: center;
  text-transform: none;
  vertical-align: -0.125em;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.anticon > * {
  line-height: 1;
}

.anticon svg {
  display: inline-block;
  vertical-align: inherit;
}

.anticon::before {
  display: none;
}

.anticon .anticon-icon {
  display: block;
}

.anticon[tabindex] {
  cursor: pointer;
}

.anticon-spin {
  -webkit-animation: loadingCircle 1s infinite linear;
  animation: loadingCircle 1s infinite linear;
}

@-webkit-keyframes loadingCircle {
  100% {
    -webkit-transform: rotate(360deg);
    transform: rotate(360deg);
  }
}

@keyframes loadingCircle {
  100% {
    -webkit-transform: rotate(360deg);
    transform: rotate(360deg);
  }
}
`;
var useInsertStyles = (eleRef) => {
  const {
    csp,
    prefixCls,
    layer,
    zeroRuntime
  } = useContext(Context_default);
  let mergedStyleStr = iconStyles;
  if (prefixCls) {
    mergedStyleStr = mergedStyleStr.replace(/anticon/g, prefixCls);
  }
  if (layer) {
    mergedStyleStr = `@layer ${layer} {
${mergedStyleStr}
}`;
  }
  useEffect2(() => {
    if (zeroRuntime) {
      return;
    }
    const ele = eleRef.current;
    const shadowRoot = getShadowRoot(ele);
    updateCSS(mergedStyleStr, "@ant-design-icons", {
      prepend: !layer,
      csp,
      attachTo: shadowRoot
    });
  }, []);
};

// node_modules/@ant-design/icons/es/components/IconBase.js
var IconBase = (props) => {
  const {
    icon,
    className,
    onClick,
    style,
    primaryColor: _primaryColor,
    secondaryColor: _secondaryColor,
    ...restProps
  } = props;
  const svgRef = React2.useRef(null);
  useInsertStyles(svgRef);
  warning(isIconDefinition(icon), `icon should be icon definiton, but got ${typeof icon}`);
  if (!isIconDefinition(icon)) {
    return null;
  }
  const target = icon;
  return generate(target.icon, `svg-${target.name}`, {
    className,
    onClick,
    style,
    "data-icon": target.name,
    width: "1em",
    height: "1em",
    fill: "currentColor",
    "aria-hidden": "true",
    ...restProps,
    ref: svgRef
  });
};
IconBase.displayName = "IconReact";
var IconBase_default = IconBase;

// node_modules/@ant-design/icons/es/components/AntdIconLight.js
function _extends() {
  _extends = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends.apply(this, arguments);
}
var Icon = /* @__PURE__ */ React3.forwardRef((props, ref) => {
  const {
    // affect outter <i>...</i>
    className,
    // affect inner <svg>...</svg>
    icon,
    spin,
    rotate,
    tabIndex,
    onClick,
    twoToneColor: _twoToneColor,
    // other
    ...restProps
  } = props;
  const {
    prefixCls = "anticon",
    rootClassName
  } = React3.useContext(Context_default);
  warning(isIconDefinition(icon), `icon should be icon definiton, but got ${typeof icon}`);
  if (!isIconDefinition(icon)) {
    return null;
  }
  const classString = clsx(rootClassName, prefixCls, {
    [`${prefixCls}-${icon.name}`]: !!icon.name,
    [`${prefixCls}-spin`]: !!spin || icon.name === "loading"
  }, className);
  let iconTabIndex = tabIndex;
  if (iconTabIndex === void 0 && onClick) {
    iconTabIndex = -1;
  }
  const svgStyle = rotate ? {
    msTransform: `rotate(${rotate}deg)`,
    transform: `rotate(${rotate}deg)`
  } : void 0;
  return /* @__PURE__ */ React3.createElement("span", _extends({
    role: "img",
    "aria-label": icon.name
  }, restProps, {
    ref,
    tabIndex: iconTabIndex,
    onClick,
    className: classString
  }), /* @__PURE__ */ React3.createElement(IconBase_default, {
    icon,
    style: svgStyle
  }));
});
if (true) {
  Icon.displayName = "AntdIcon";
}
var AntdIconLight_default = Icon;

// node_modules/@ant-design/icons/es/icons/CheckOutlined.js
const __shared_react_17 = globalThis.__AGENT_CREW__.shared["react"];
const React4 = __shared_react_17;

// node_modules/@ant-design/icons-svg/es/asn/CheckOutlined.js
var CheckOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 00-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z" } }] }, "name": "check", "theme": "outlined" };
var CheckOutlined_default = CheckOutlined;

// node_modules/@ant-design/icons/es/icons/CheckOutlined.js
function _extends2() {
  _extends2 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends2.apply(this, arguments);
}
var CheckOutlined2 = (props, ref) => /* @__PURE__ */ React4.createElement(AntdIconLight_default, _extends2({}, props, {
  ref,
  icon: CheckOutlined_default
}));
var RefIcon = /* @__PURE__ */ React4.forwardRef(CheckOutlined2);
if (true) {
  RefIcon.displayName = "CheckOutlined";
}
var CheckOutlined_default2 = RefIcon;

// node_modules/@ant-design/icons/es/icons/CloseCircleOutlined.js
const __shared_react_18 = globalThis.__AGENT_CREW__.shared["react"];
const React5 = __shared_react_18;

// node_modules/@ant-design/icons-svg/es/asn/CloseCircleOutlined.js
var CloseCircleOutlined = { "icon": { "tag": "svg", "attrs": { "fill-rule": "evenodd", "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M512 64c247.4 0 448 200.6 448 448S759.4 960 512 960 64 759.4 64 512 264.6 64 512 64zm0 76c-205.4 0-372 166.6-372 372s166.6 372 372 372 372-166.6 372-372-166.6-372-372-372zm128.01 198.83c.03 0 .05.01.09.06l45.02 45.01a.2.2 0 01.05.09.12.12 0 010 .07c0 .02-.01.04-.05.08L557.25 512l127.87 127.86a.27.27 0 01.05.06v.02a.12.12 0 010 .07c0 .03-.01.05-.05.09l-45.02 45.02a.2.2 0 01-.09.05.12.12 0 01-.07 0c-.02 0-.04-.01-.08-.05L512 557.25 384.14 685.12c-.04.04-.06.05-.08.05a.12.12 0 01-.07 0c-.03 0-.05-.01-.09-.05l-45.02-45.02a.2.2 0 01-.05-.09.12.12 0 010-.07c0-.02.01-.04.06-.08L466.75 512 338.88 384.14a.27.27 0 01-.05-.06l-.01-.02a.12.12 0 010-.07c0-.03.01-.05.05-.09l45.02-45.02a.2.2 0 01.09-.05.12.12 0 01.07 0c.02 0 .04.01.08.06L512 466.75l127.86-127.86c.04-.05.06-.06.08-.06a.12.12 0 01.07 0z" } }] }, "name": "close-circle", "theme": "outlined" };
var CloseCircleOutlined_default = CloseCircleOutlined;

// node_modules/@ant-design/icons/es/icons/CloseCircleOutlined.js
function _extends3() {
  _extends3 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends3.apply(this, arguments);
}
var CloseCircleOutlined2 = (props, ref) => /* @__PURE__ */ React5.createElement(AntdIconLight_default, _extends3({}, props, {
  ref,
  icon: CloseCircleOutlined_default
}));
var RefIcon2 = /* @__PURE__ */ React5.forwardRef(CloseCircleOutlined2);
if (true) {
  RefIcon2.displayName = "CloseCircleOutlined";
}
var CloseCircleOutlined_default2 = RefIcon2;

// node_modules/@ant-design/icons/es/icons/CloseOutlined.js
const __shared_react_19 = globalThis.__AGENT_CREW__.shared["react"];
const React6 = __shared_react_19;

// node_modules/@ant-design/icons-svg/es/asn/CloseOutlined.js
var CloseOutlined = { "icon": { "tag": "svg", "attrs": { "fill-rule": "evenodd", "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M799.86 166.31c.02 0 .04.02.08.06l57.69 57.7c.04.03.05.05.06.08a.12.12 0 010 .06c0 .03-.02.05-.06.09L569.93 512l287.7 287.7c.04.04.05.06.06.09a.12.12 0 010 .07c0 .02-.02.04-.06.08l-57.7 57.69c-.03.04-.05.05-.07.06a.12.12 0 01-.07 0c-.03 0-.05-.02-.09-.06L512 569.93l-287.7 287.7c-.04.04-.06.05-.09.06a.12.12 0 01-.07 0c-.02 0-.04-.02-.08-.06l-57.69-57.7c-.04-.03-.05-.05-.06-.07a.12.12 0 010-.07c0-.03.02-.05.06-.09L454.07 512l-287.7-287.7c-.04-.04-.05-.06-.06-.09a.12.12 0 010-.07c0-.02.02-.04.06-.08l57.7-57.69c.03-.04.05-.05.07-.06a.12.12 0 01.07 0c.03 0 .05.02.09.06L512 454.07l287.7-287.7c.04-.04.06-.05.09-.06a.12.12 0 01.07 0z" } }] }, "name": "close", "theme": "outlined" };
var CloseOutlined_default = CloseOutlined;

// node_modules/@ant-design/icons/es/icons/CloseOutlined.js
function _extends4() {
  _extends4 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends4.apply(this, arguments);
}
var CloseOutlined2 = (props, ref) => /* @__PURE__ */ React6.createElement(AntdIconLight_default, _extends4({}, props, {
  ref,
  icon: CloseOutlined_default
}));
var RefIcon3 = /* @__PURE__ */ React6.forwardRef(CloseOutlined2);
if (true) {
  RefIcon3.displayName = "CloseOutlined";
}
var CloseOutlined_default2 = RefIcon3;

// node_modules/@ant-design/icons/es/icons/DownOutlined.js
const __shared_react_20 = globalThis.__AGENT_CREW__.shared["react"];
const React7 = __shared_react_20;

// node_modules/@ant-design/icons-svg/es/asn/DownOutlined.js
var DownOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M884 256h-75c-5.1 0-9.9 2.5-12.9 6.6L512 654.2 227.9 262.6c-3-4.1-7.8-6.6-12.9-6.6h-75c-6.5 0-10.3 7.4-6.5 12.7l352.6 486.1c12.8 17.6 39 17.6 51.7 0l352.6-486.1c3.9-5.3.1-12.7-6.4-12.7z" } }] }, "name": "down", "theme": "outlined" };
var DownOutlined_default = DownOutlined;

// node_modules/@ant-design/icons/es/icons/DownOutlined.js
function _extends5() {
  _extends5 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends5.apply(this, arguments);
}
var DownOutlined2 = (props, ref) => /* @__PURE__ */ React7.createElement(AntdIconLight_default, _extends5({}, props, {
  ref,
  icon: DownOutlined_default
}));
var RefIcon4 = /* @__PURE__ */ React7.forwardRef(DownOutlined2);
if (true) {
  RefIcon4.displayName = "DownOutlined";
}
var DownOutlined_default2 = RefIcon4;

// node_modules/@ant-design/icons/es/icons/InfoCircleOutlined.js
const __shared_react_21 = globalThis.__AGENT_CREW__.shared["react"];
const React8 = __shared_react_21;

// node_modules/@ant-design/icons-svg/es/asn/InfoCircleOutlined.js
var InfoCircleOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z" } }, { "tag": "path", "attrs": { "d": "M464 336a48 48 0 1096 0 48 48 0 10-96 0zm72 112h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V456c0-4.4-3.6-8-8-8z" } }] }, "name": "info-circle", "theme": "outlined" };
var InfoCircleOutlined_default = InfoCircleOutlined;

// node_modules/@ant-design/icons/es/icons/InfoCircleOutlined.js
function _extends6() {
  _extends6 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends6.apply(this, arguments);
}
var InfoCircleOutlined2 = (props, ref) => /* @__PURE__ */ React8.createElement(AntdIconLight_default, _extends6({}, props, {
  ref,
  icon: InfoCircleOutlined_default
}));
var RefIcon5 = /* @__PURE__ */ React8.forwardRef(InfoCircleOutlined2);
if (true) {
  RefIcon5.displayName = "InfoCircleOutlined";
}
var InfoCircleOutlined_default2 = RefIcon5;

// node_modules/@ant-design/icons/es/icons/MoreOutlined.js
const __shared_react_22 = globalThis.__AGENT_CREW__.shared["react"];
const React9 = __shared_react_22;

// node_modules/@ant-design/icons-svg/es/asn/MoreOutlined.js
var MoreOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M456 231a56 56 0 10112 0 56 56 0 10-112 0zm0 280a56 56 0 10112 0 56 56 0 10-112 0zm0 280a56 56 0 10112 0 56 56 0 10-112 0z" } }] }, "name": "more", "theme": "outlined" };
var MoreOutlined_default = MoreOutlined;

// node_modules/@ant-design/icons/es/icons/MoreOutlined.js
function _extends7() {
  _extends7 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends7.apply(this, arguments);
}
var MoreOutlined2 = (props, ref) => /* @__PURE__ */ React9.createElement(AntdIconLight_default, _extends7({}, props, {
  ref,
  icon: MoreOutlined_default
}));
var RefIcon6 = /* @__PURE__ */ React9.forwardRef(MoreOutlined2);
if (true) {
  RefIcon6.displayName = "MoreOutlined";
}
var MoreOutlined_default2 = RefIcon6;

// node_modules/@ant-design/icons/es/icons/RightCircleOutlined.js
const __shared_react_23 = globalThis.__AGENT_CREW__.shared["react"];
const React10 = __shared_react_23;

// node_modules/@ant-design/icons-svg/es/asn/RightCircleOutlined.js
var RightCircleOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M666.7 505.5l-246-178A8 8 0 00408 334v46.9c0 10.2 4.9 19.9 13.2 25.9L566.6 512 421.2 617.2c-8.3 6-13.2 15.6-13.2 25.9V690c0 6.5 7.4 10.3 12.7 6.5l246-178c4.4-3.2 4.4-9.8 0-13z" } }, { "tag": "path", "attrs": { "d": "M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z" } }] }, "name": "right-circle", "theme": "outlined" };
var RightCircleOutlined_default = RightCircleOutlined;

// node_modules/@ant-design/icons/es/icons/RightCircleOutlined.js
function _extends8() {
  _extends8 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends8.apply(this, arguments);
}
var RightCircleOutlined2 = (props, ref) => /* @__PURE__ */ React10.createElement(AntdIconLight_default, _extends8({}, props, {
  ref,
  icon: RightCircleOutlined_default
}));
var RefIcon7 = /* @__PURE__ */ React10.forwardRef(RightCircleOutlined2);
if (true) {
  RefIcon7.displayName = "RightCircleOutlined";
}
var RightCircleOutlined_default2 = RefIcon7;

// node_modules/@ant-design/icons/es/icons/RightOutlined.js
const __shared_react_24 = globalThis.__AGENT_CREW__.shared["react"];
const React11 = __shared_react_24;

// node_modules/@ant-design/icons-svg/es/asn/RightOutlined.js
var RightOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M765.7 486.8L314.9 134.7A7.97 7.97 0 00302 141v77.3c0 4.9 2.3 9.6 6.1 12.6l360 281.1-360 281.1c-3.9 3-6.1 7.7-6.1 12.6V883c0 6.7 7.7 10.4 12.9 6.3l450.8-352.1a31.96 31.96 0 000-50.4z" } }] }, "name": "right", "theme": "outlined" };
var RightOutlined_default = RightOutlined;

// node_modules/@ant-design/icons/es/icons/RightOutlined.js
function _extends9() {
  _extends9 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends9.apply(this, arguments);
}
var RightOutlined2 = (props, ref) => /* @__PURE__ */ React11.createElement(AntdIconLight_default, _extends9({}, props, {
  ref,
  icon: RightOutlined_default
}));
var RefIcon8 = /* @__PURE__ */ React11.forwardRef(RightOutlined2);
if (true) {
  RefIcon8.displayName = "RightOutlined";
}
var RightOutlined_default2 = RefIcon8;

// node_modules/@ant-design/icons/es/icons/SearchOutlined.js
const __shared_react_25 = globalThis.__AGENT_CREW__.shared["react"];
const React12 = __shared_react_25;

// node_modules/@ant-design/icons-svg/es/asn/SearchOutlined.js
var SearchOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0011.6 0l43.6-43.5a8.2 8.2 0 000-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z" } }] }, "name": "search", "theme": "outlined" };
var SearchOutlined_default = SearchOutlined;

// node_modules/@ant-design/icons/es/icons/SearchOutlined.js
function _extends10() {
  _extends10 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends10.apply(this, arguments);
}
var SearchOutlined2 = (props, ref) => /* @__PURE__ */ React12.createElement(AntdIconLight_default, _extends10({}, props, {
  ref,
  icon: SearchOutlined_default
}));
var RefIcon9 = /* @__PURE__ */ React12.forwardRef(SearchOutlined2);
if (true) {
  RefIcon9.displayName = "SearchOutlined";
}
var SearchOutlined_default2 = RefIcon9;

// node_modules/@ant-design/icons/es/icons/WarningOutlined.js
const __shared_react_26 = globalThis.__AGENT_CREW__.shared["react"];
const React13 = __shared_react_26;

// node_modules/@ant-design/icons-svg/es/asn/WarningOutlined.js
var WarningOutlined = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M464 720a48 48 0 1096 0 48 48 0 10-96 0zm16-304v184c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V416c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8zm475.7 440l-416-720c-6.2-10.7-16.9-16-27.7-16s-21.6 5.3-27.7 16l-416 720C56 877.4 71.4 904 96 904h832c24.6 0 40-26.6 27.7-48zm-783.5-27.9L512 239.9l339.8 588.2H172.2z" } }] }, "name": "warning", "theme": "outlined" };
var WarningOutlined_default = WarningOutlined;

// node_modules/@ant-design/icons/es/icons/WarningOutlined.js
function _extends11() {
  _extends11 = Object.assign ? Object.assign.bind() : function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  };
  return _extends11.apply(this, arguments);
}
var WarningOutlined2 = (props, ref) => /* @__PURE__ */ React13.createElement(AntdIconLight_default, _extends11({}, props, {
  ref,
  icon: WarningOutlined_default
}));
var RefIcon10 = /* @__PURE__ */ React13.forwardRef(WarningOutlined2);
if (true) {
  RefIcon10.displayName = "WarningOutlined";
}
var WarningOutlined_default2 = RefIcon10;

// node_modules/@comobytes/agent-crew-ui/dist/components/Banner.js
const __shared_react_jsx_runtime_27 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx3, jsxs: _jsxs2 } = __shared_react_jsx_runtime_27;
const __shared_styled_components_28 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled4 } = __shared_styled_components_28;
var TONES = {
  warn: { fg: COLOR.warn, bg: COLOR.tintAmberBg, line: COLOR.tintAmberLine, icon: _jsx3(WarningOutlined_default2, {}), name: "Warning" },
  bad: { fg: COLOR.bad, bg: COLOR.tintRedBg, line: COLOR.tintRedLine, icon: _jsx3(CloseCircleOutlined_default2, {}), name: "Error" },
  info: { fg: COLOR.link, bg: COLOR.tintCyanBg, line: COLOR.tintCyanLine, icon: _jsx3(InfoCircleOutlined_default2, {}), name: "Information" }
};
var Box = styled4.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid ${({ $tone }) => TONES[$tone].line};
  border-radius: ${RADIUS.card};
  background: ${({ $tone }) => TONES[$tone].bg};
`;
var Icon2 = styled4.span`
  display: inline-flex;
  color: ${({ $tone }) => TONES[$tone].fg};
  font-size: 16px;
`;
var Text = styled4.div`
  flex: 1;
  min-width: 200px;
`;
var Title = styled4.strong`
  display: block;
  color: ${({ $tone }) => TONES[$tone].fg};
`;
var Line = styled4.div`
  font-size: 12px;
  color: ${COLOR.text2};
`;
var Actions = styled4.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;
var Banner = ({ tone, title, children, actions, live = false }) => _jsxs2(Box, { $tone: tone, role: live ? tone === "bad" ? "alert" : "status" : void 0, children: [_jsx3(Icon2, { $tone: tone, role: "img", "aria-label": TONES[tone].name, children: TONES[tone].icon }), _jsxs2(Text, { children: [_jsx3(Title, { $tone: tone, children: title }), children && _jsx3(Line, { children })] }), actions && _jsx3(Actions, { children: actions })] });

// node_modules/@comobytes/agent-crew-ui/dist/components/Chip.js
const __shared_react_jsx_runtime_29 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx4 } = __shared_react_jsx_runtime_29;
const __shared_styled_components_30 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { css: css2, styled: styled5 } = __shared_styled_components_30;
var CHIP_TONES = {
  accent: { fg: COLOR.primary, bg: COLOR.tintAccentBg, line: COLOR.tintAccentLine },
  blue: { fg: COLOR.blue, bg: COLOR.tintBlueBg, line: COLOR.tintBlueLine },
  violet: { fg: COLOR.violet, bg: COLOR.tintVioletBg, line: COLOR.tintVioletLine },
  amber: { fg: COLOR.warn, bg: COLOR.tintAmberBg, line: COLOR.tintAmberLine },
  cyan: { fg: COLOR.link, bg: COLOR.tintCyanBg, line: COLOR.tintCyanLine },
  red: { fg: COLOR.bad, bg: COLOR.tintRedBg, line: COLOR.tintRedLine },
  internal: { fg: COLOR.tintInternalFg, bg: COLOR.tintInternalBg, line: COLOR.tintInternalLine },
  neutral: { fg: COLOR.text2, bg: COLOR.panelRaised, line: COLOR.lineStrong },
  muted: { fg: COLOR.muted, bg: COLOR.panel, line: COLOR.line }
};
var Box2 = styled5.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 6px;
  border-radius: ${RADIUS.chip};
  font-size: 11px;
  line-height: 18px;
  font-weight: 600;
  white-space: nowrap;
  ${({ $tone }) => {
  const t = CHIP_TONES[$tone];
  return css2`color: ${t.fg}; background: ${t.bg}; border: 1px solid ${t.line};`;
}}
  ${({ $large }) => $large && css2`height: 32px; padding: 0 12px; font-size: 14px; border-radius: ${RADIUS.control};`}
  a { color: inherit; }
`;
var Chip = ({ tone = "neutral", title, large = false, children }) => _jsx4(Box2, { $tone: tone, $large: large, title, children });

// node_modules/@comobytes/agent-crew-ui/dist/components/PageHeader.js
const __shared_react_jsx_runtime_31 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx5, jsxs: _jsxs3 } = __shared_react_jsx_runtime_31;
const __shared_styled_components_32 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled6 } = __shared_styled_components_32;
var Bar = styled6.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  font-family: ${MONO};
`;
var Titles = styled6.div`
  flex: 1;
  min-width: 240px;
`;
var Actions2 = styled6.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;
var Prompt = styled6.div`
  font-size: 12px;
  color: ${COLOR.muted};
`;
var H1 = styled6.h1`
  margin: 4px 0 0;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -1px;
  color: ${COLOR.text};
  & > span { color: ${COLOR.primary}; }
`;
var Description = styled6.p`
  margin: 4px 0 0;
  color: ${COLOR.text2};
`;
var PageHeader = ({ command, title, description, children }) => _jsxs3(Bar, { children: [_jsxs3(Titles, { children: [_jsxs3(Prompt, { children: ["$ ", command] }), _jsxs3(H1, { children: [title, _jsx5("span", { "aria-hidden": "true", children: "." })] }), description && _jsx5(Description, { children: description })] }), children && _jsx5(Actions2, { children })] });

// node_modules/@comobytes/agent-crew-ui/dist/components/SearchInput.js
const __shared_react_jsx_runtime_33 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx7 } = __shared_react_jsx_runtime_33;
const __shared_react_34 = globalThis.__AGENT_CREW__.shared["react"];
const { forwardRef: forwardRef14, useImperativeHandle, useRef: useRef2 } = __shared_react_34;
const __shared_antd_35 = globalThis.__AGENT_CREW__.shared["antd"];
const { Input } = __shared_antd_35;

// node_modules/@comobytes/agent-crew-ui/dist/components/IconButton.js
const __shared_react_jsx_runtime_36 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx6 } = __shared_react_jsx_runtime_36;
const __shared_react_37 = globalThis.__AGENT_CREW__.shared["react"];
const { forwardRef: forwardRef13 } = __shared_react_37;
const __shared_styled_components_38 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled7 } = __shared_styled_components_38;
var Square = styled7(Button)`
  &.ant-btn.ant-btn:not(:disabled) { ${({ $tone }) => $tone && `color: ${$tone === "accent" ? COLOR.primary : COLOR.bad};`} }
`;
var IconButton = forwardRef13(({ label, icon, size = 32, tone, ...rest }, ref) => _jsx6(Square, { ...rest, ref, size: size === 24 ? "small" : "middle", $tone: tone, icon, "aria-label": label }));
IconButton.displayName = "IconButton";

// node_modules/@comobytes/agent-crew-ui/dist/components/SearchInput.js
var SearchInput = forwardRef14(({ value, onValue, hint, ...rest }, ref) => {
  const input = useRef2(null);
  useImperativeHandle(ref, () => input.current, []);
  const clear = () => {
    onValue("");
    input.current?.focus();
  };
  return _jsx7(Input, { "aria-label": rest.placeholder ?? "Search", ...rest, ref: input, value, onChange: (e) => onValue(e.target.value), prefix: _jsx7(SearchOutlined_default2, { "aria-hidden": "true" }), suffix: value ? _jsx7(IconButton, { size: 24, kind: "text", label: "Clear search", icon: _jsx7(CloseOutlined_default2, {}), onClick: clear }) : hint && _jsx7(Kbd, { children: hint }) });
});
SearchInput.displayName = "SearchInput";

// node_modules/@comobytes/agent-crew-ui/dist/components/useToast.js
const __shared_react_jsx_runtime_39 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx8 } = __shared_react_jsx_runtime_39;
const __shared_react_40 = globalThis.__AGENT_CREW__.shared["react"];
const { useMemo } = __shared_react_40;
const __shared_antd_41 = globalThis.__AGENT_CREW__.shared["antd"];
const { App } = __shared_antd_41;
var useToast = () => {
  const { notification } = App.useApp();
  return useMemo(() => {
    const show = (message, ok) => notification.open({
      title: message,
      icon: ok ? _jsx8(CheckOutlined_default2, { "aria-label": "Success" }) : _jsx8(CloseOutlined_default2, { "aria-label": "Error" }),
      placement: "bottomRight",
      duration: 4,
      pauseOnHover: true,
      role: ok ? "status" : "alert",
      styles: { root: { border: `1px solid ${ok ? COLOR.tintAccentLine : COLOR.bad}`, color: ok ? COLOR.primary : COLOR.bad } }
    });
    return { success: (message) => show(message, true), error: (message) => show(message, false) };
  }, [notification]);
};

// src/SentryBits.tsx
const __shared_styled_components_42 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled8 = __shared_styled_components_42.default ?? __shared_styled_components_42;

// src/sentry.view.ts
var LEVELS = ["fatal", "error", "warning", "info"];
var DEFAULT_LEVELS = ["fatal", "error", "warning"];
var PERIOD_OPTIONS = ["24h", "14d"];
var SORT_OPTIONS = [{ value: "date", label: "last seen" }, { value: "freq", label: "events" }, { value: "user", label: "users" }, { value: "new", label: "first seen" }];
var ROWS_SHOWN = 5;
var PRODUCTION_NAMES = ["production", "prod"];
var toDefaultEnvironments = (all) => all.filter((e) => PRODUCTION_NAMES.includes(e.toLowerCase()));
var toApplicableEnvironments = (all, projects, picked) => {
  const relevant = projects.filter((p) => !picked.length || picked.includes(p.slug));
  if (!relevant.length || relevant.some((p) => !p.environments)) return all;
  const seen = new Set(relevant.flatMap((p) => p.environments ?? []));
  return all.filter((e) => seen.has(e));
};
var toToggled = (picked, value) => picked.includes(value) ? picked.filter((p) => p !== value) : [...picked, value];
var countLevels = (issues) => {
  const out = {};
  for (const i of issues) out[i.level] = (out[i.level] ?? 0) + 1;
  return out;
};
var toFilterLevel = (level) => LEVELS.includes(level) ? level : "info";
var filterByLevels = (issues, levels) => levels.length ? issues.filter((i) => levels.includes(toFilterLevel(i.level))) : issues;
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
var toFailureKind = (message) => {
  if (/rejected the token/i.test(message)) return "token";
  if (/not allowed to read|scope/i.test(message)) return "scope";
  if (/could not reach|did not answer/i.test(message)) return "unreachable";
  return "other";
};
var toSparkPoints = (values, w, h) => {
  if (values.length < 2) return "";
  const max = Math.max(...values, 1);
  const step = w / (values.length - 1);
  return values.map((v, n) => `${+(n * step).toFixed(1)},${+(h - v / max * (h - 2) - 1).toFixed(1)}`).join(" ");
};
var toRepoForProject = (repos, slug) => repos?.[slug.toLowerCase()];

// src/SentryBits.tsx
const __shared_react_jsx_runtime_43 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment, jsx: jsx2, jsxs: jsxs2 } = __shared_react_jsx_runtime_43;
var LEVEL_TONE = { fatal: "violet", error: "red", warning: "amber", info: "blue" };
var toLevelTone = (level) => LEVEL_TONE[level] ?? "muted";
var LevelTag = ({ level }) => /* @__PURE__ */ jsx2(Chip, { tone: toLevelTone(level), children: level });
var LevelBar = styled8.span`
  align-self: stretch;
  width: 3px;
  border-radius: ${RADIUS.chip};
  background: ${({ $level }) => CHIP_TONES[toLevelTone($level)].fg};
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
var Svg = styled8.svg`
  flex: none;
  color: ${COLOR.muted};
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
var Muted = styled8.span`
  color: ${COLOR.text2};
`;
var IssueFlags = ({ issue }) => /* @__PURE__ */ jsxs2(Fragment, { children: [
  issue.isNew && /* @__PURE__ */ jsx2(Chip, { tone: "cyan", children: "new" }),
  issue.regressed && /* @__PURE__ */ jsx2(Chip, { tone: "amber", children: "regressed" }),
  issue.escalating && /* @__PURE__ */ jsx2(Chip, { tone: "red", children: "escalating" })
] });

// src/SentryDetail.tsx
const __shared_react_44 = globalThis.__AGENT_CREW__.shared["react"];
const { Fragment: Fragment2, useEffect: useEffect3, useState: useState3 } = __shared_react_44;
const __shared_antd_45 = globalThis.__AGENT_CREW__.shared["antd"];
const { Skeleton, Tabs } = __shared_antd_45;
const __shared_styled_components_46 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled10 = __shared_styled_components_46.default ?? __shared_styled_components_46;

// src/SentrySkillMenu.tsx
const __shared_react_47 = globalThis.__AGENT_CREW__.shared["react"];
const { useState: useState2 } = __shared_react_47;
const __shared_antd_48 = globalThis.__AGENT_CREW__.shared["antd"];
const { Dropdown, Input: Input2, Tooltip } = __shared_antd_48;
const __shared_styled_components_49 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled9 = __shared_styled_components_49.default ?? __shared_styled_components_49;
const __shared_react_jsx_runtime_50 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx3, jsxs: jsxs3 } = __shared_react_jsx_runtime_50;
var OTHER_SHOWN = 6;
var Panel = styled9.div`
  width: 280px;
  padding: 8px;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
  background: ${COLOR.panel};
`;
var Heading = styled9.div`
  margin: 8px 0 2px;
  color: ${COLOR.muted};
  font-size: 11px;
`;
var Item = styled9.button`
  display: block;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: ${RADIUS.control};
  background: transparent;
  color: ${COLOR.text};
  font: inherit;
  text-align: left;
  cursor: pointer;
  &:hover { background: ${COLOR.panelActive}; }
`;
var Hint = styled9.div`
  margin-top: 8px;
  color: ${COLOR.muted};
  font-size: 12px;
`;
var More = styled9(Item)`
  color: ${COLOR.text2};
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
      Input2,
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
    /* @__PURE__ */ jsx3(Hint, { children: "the skill gets the issue as its task" })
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

// src/SentryDetail.tsx
const __shared_react_jsx_runtime_51 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment: Fragment3, jsx: jsx4, jsxs: jsxs4 } = __shared_react_jsx_runtime_51;
var Stack = styled10.div`
  display: grid;
  gap: 12px;
`;
var Line2 = styled10.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;
var Heading2 = styled10.h4`
  margin: 0;
  word-break: break-word;
`;
var Muted2 = styled10.span`
  color: ${COLOR.text2};
  word-break: break-word;
`;
var FrameBox = styled10.div`
  padding-left: 8px;
  border-left: 3px solid ${({ $inApp }) => $inApp ? COLOR.primary : COLOR.lineStrong};
`;
var Code = styled10.pre`
  margin: 4px 0 0;
  padding: 10px 0;
  overflow-x: auto;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.control};
  background: ${COLOR.editorBg};
  color: ${COLOR.text};
  font: 12px/20px ${MONO};
`;
var CodeLine = styled10.div`
  width: max-content;
  min-width: 100%;
  padding: 0 12px 0 0;
  background: ${({ $hit }) => $hit ? COLOR.tintRedBg : "transparent"};
  font-weight: ${({ $hit }) => $hit ? 700 : 400};
`;
var Table = styled10.dl`
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 4px 16px;
  margin: 0;
  dd { margin: 0; word-break: break-word; }
  dt { color: ${COLOR.muted}; }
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
      Button,
      {
        kind: "link",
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
  useEffect3(() => {
    let live = true;
    setResult(null);
    setError(null);
    ctx.api(`/issue?ref=${encodeURIComponent(listed.id)}`).then((r2) => {
      if (live) setResult(r2);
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
    /* @__PURE__ */ jsxs4(Line2, { children: [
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
    /* @__PURE__ */ jsxs4(Line2, { children: [
      /* @__PURE__ */ jsx4(
        Button,
        {
          kind: "primary",
          size: "small",
          icon: /* @__PURE__ */ jsx4(RightCircleOutlined_default2, {}),
          disabled: !ctx.newTask || !result && !error,
          onClick: () => onTask(issue, event, result?.eventError ?? error ?? void 0),
          children: "start task"
        }
      ),
      /* @__PURE__ */ jsx4(
        SkillDropdown,
        {
          skills,
          enabled: !!ctx.startTask,
          onPick: (s) => onSkill(s, issue),
          children: ({ disabled }) => /* @__PURE__ */ jsx4(
            Button,
            {
              size: "small",
              disabled,
              icon: /* @__PURE__ */ jsx4(DownOutlined_default2, {}),
              iconPlacement: "end",
              children: "run skill"
            }
          )
        }
      ),
      issue.url && /* @__PURE__ */ jsx4(
        Button,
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
      Banner,
      {
        live: true,
        tone: "bad",
        title: error
      }
    ),
    result?.eventError && /* @__PURE__ */ jsx4(
      Banner,
      {
        tone: "warn",
        title: "The latest event could not be loaded",
        children: result.eventError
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

// src/SentryGroup.tsx
const __shared_antd_52 = globalThis.__AGENT_CREW__.shared["antd"];
const { Tooltip: Tooltip2 } = __shared_antd_52;
const __shared_styled_components_53 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled15 = __shared_styled_components_53.default ?? __shared_styled_components_53;

// node_modules/@comobytes/agent-crew-ui/dist/components/Card.js
const __shared_react_jsx_runtime_54 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx10, jsxs: _jsxs5 } = __shared_react_jsx_runtime_54;
const __shared_react_55 = globalThis.__AGENT_CREW__.shared["react"];
const { useId } = __shared_react_55;
const __shared_styled_components_56 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled12 } = __shared_styled_components_56;

// node_modules/@comobytes/agent-crew-ui/dist/components/SectionTitle.js
const __shared_react_jsx_runtime_57 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx9, jsxs: _jsxs4 } = __shared_react_jsx_runtime_57;
const __shared_styled_components_58 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled11 } = __shared_styled_components_58;
var Row = styled11.span`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  font-family: ${MONO};
  font-size: ${({ $large }) => $large ? "20px" : "13px"};
  font-weight: 400;
  margin: 0;
`;
var Muted3 = styled11.span`color: ${COLOR.muted};`;
var Title2 = styled11.strong`color: ${COLOR.text}; font-weight: 700;`;
var SectionTitle = ({ title, flags, large = false, as = "span" }) => _jsxs4(Row, { as, $large: large, children: [_jsx9(Muted3, { "aria-hidden": "true", children: "//" }), _jsx9(Title2, { children: title }), flags && Object.entries(flags).map(([k, v]) => _jsxs4(Muted3, { children: ["--", k, v === "" ? "" : `=${v}`] }, k))] });

// node_modules/@comobytes/agent-crew-ui/dist/components/Card.js
var CardFrame = styled12.section`
  min-width: 0;
  background: ${COLOR.panel};
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
`;
var CardHead = styled12.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
`;
var Body = styled12.div`
  padding: ${({ $flush }) => $flush ? "0" : "14px 16px"};
  ${CardHead} + & { padding-top: 0; }
`;

// src/SentrySidebar.tsx
const __shared_styled_components_59 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled14 = __shared_styled_components_59.default ?? __shared_styled_components_59;

// src/SentryTogglePills.tsx
const __shared_styled_components_60 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled13 = __shared_styled_components_60.default ?? __shared_styled_components_60;
const __shared_react_jsx_runtime_61 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx5, jsxs: jsxs5 } = __shared_react_jsx_runtime_61;
var Row2 = styled13.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
  background: ${COLOR.panel};
`;
var Pill = styled13.label`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid ${({ $on }) => $on ? COLOR.tintAccentLine : COLOR.lineStrong};
  border-radius: 999px;
  background: ${({ $on }) => $on ? COLOR.tintAccentBg : "transparent"};
  color: ${({ $on }) => $on ? COLOR.primary : COLOR.text2};
  font-size: 12px;
  overflow-wrap: anywhere;
  cursor: pointer;
  &:focus-within { outline: 2px solid ${COLOR.primary}; outline-offset: 2px; }
  & > input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
  & em { font-style: normal; color: ${COLOR.muted}; }
`;
var Dot = styled13.span`
  color: ${({ $color }) => $color};
`;
var TogglePills = ({ label, options }) => /* @__PURE__ */ jsx5(
  Row2,
  {
    role: "group",
    "aria-label": label,
    children: options.map((o) => /* @__PURE__ */ jsxs5(
      Pill,
      {
        $on: o.on,
        children: [
          /* @__PURE__ */ jsx5(
            "input",
            {
              type: "checkbox",
              checked: o.on,
              onChange: o.onSelect
            }
          ),
          /* @__PURE__ */ jsx5(
            Dot,
            {
              $color: o.dot ?? (o.on ? COLOR.primary : COLOR.muted),
              "aria-hidden": "true",
              children: "\u25CF"
            }
          ),
          o.label,
          " ",
          o.count !== void 0 && /* @__PURE__ */ jsx5("em", { children: o.count })
        ]
      },
      o.key
    ))
  }
);

// src/SentrySidebar.tsx
const __shared_react_jsx_runtime_62 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx6, jsxs: jsxs6 } = __shared_react_jsx_runtime_62;
var TONES2 = ["blue", "violet", "accent", "cyan"];
var toProjectTone = (slug) => {
  let h = 0;
  for (const ch of slug) h = h * 31 + ch.charCodeAt(0) >>> 0;
  return TONES2[h % TONES2.length];
};
var Side = styled14.aside`
  display: grid;
  align-content: start;
  gap: 16px;
  min-width: 0;
`;
var Title3 = styled14.div`
  margin-bottom: 8px;
`;
var Hint2 = styled14.div`
  padding: 4px 10px 0;
  color: ${COLOR.muted};
  font-size: 11px;
`;
var SentrySidebar = ({ projects, picked, levels, issues, pickedEnvironments, environments, onProjects, onLevels, onEnvironments }) => {
  const counts = countLevels(issues);
  const total = projects.reduce((n, p) => n + (p.unresolved ?? 0), 0);
  const levelPills = [
    { key: "", label: "all levels", on: !levels.length, onSelect: () => onLevels([]) },
    ...LEVELS.map((l) => ({
      key: l,
      label: l,
      count: counts[l] ?? 0,
      on: levels.includes(l),
      dot: CHIP_TONES[toLevelTone(l)].fg,
      onSelect: () => onLevels(toToggled(levels, l))
    }))
  ];
  const projectPills = [
    { key: "", label: "all projects", count: total || void 0, on: !picked.length, onSelect: () => onProjects([]) },
    ...projects.map((p) => ({
      key: p.slug,
      label: p.name,
      count: p.unresolved,
      on: picked.includes(p.slug),
      dot: CHIP_TONES[toProjectTone(p.slug)].fg,
      onSelect: () => onProjects(toToggled(picked, p.slug))
    }))
  ];
  const environmentPills = [
    { key: "", label: "all environments", on: !pickedEnvironments.length, onSelect: () => onEnvironments([]) },
    ...environments.map((e) => ({ key: e, label: e, on: pickedEnvironments.includes(e), onSelect: () => onEnvironments(toToggled(pickedEnvironments, e)) }))
  ];
  return /* @__PURE__ */ jsxs6(Side, { children: [
    /* @__PURE__ */ jsxs6("div", { children: [
      /* @__PURE__ */ jsx6(Title3, { children: /* @__PURE__ */ jsx6(SectionTitle, { title: "projects" }) }),
      /* @__PURE__ */ jsx6(
        TogglePills,
        {
          label: "Projects",
          options: projectPills
        }
      ),
      /* @__PURE__ */ jsx6(Hint2, { title: "Set the project list in Settings \u2192 Plugins \u2192 Sentry (Default project)", children: "+ choose projects: Settings \u2192 Plugins" })
    ] }),
    /* @__PURE__ */ jsxs6("div", { children: [
      /* @__PURE__ */ jsx6(Title3, { children: /* @__PURE__ */ jsx6(SectionTitle, { title: "level" }) }),
      /* @__PURE__ */ jsx6(
        TogglePills,
        {
          label: "Levels",
          options: levelPills
        }
      )
    ] }),
    /* @__PURE__ */ jsxs6("div", { children: [
      /* @__PURE__ */ jsx6(Title3, { children: /* @__PURE__ */ jsx6(SectionTitle, { title: "environment" }) }),
      /* @__PURE__ */ jsx6(
        TogglePills,
        {
          label: "Environments",
          options: environmentPills
        }
      )
    ] })
  ] });
};

// src/SentryGroup.tsx
const __shared_react_jsx_runtime_63 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx7, jsxs: jsxs7 } = __shared_react_jsx_runtime_63;
var Section = styled15(CardFrame)`
  overflow: hidden;
`;
var Head = styled15.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 12px;
`;
var Toggle = styled15.button`
  display: flex;
  flex: 1;
  gap: 10px;
  align-items: center;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${COLOR.text};
  font: inherit;
  text-align: left;
  cursor: pointer;
`;
var Tile = styled15.span`
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid ${({ $tone }) => CHIP_TONES[$tone].line};
  border-radius: ${RADIUS.chip};
  background: ${({ $tone }) => CHIP_TONES[$tone].bg};
  color: ${({ $tone }) => CHIP_TONES[$tone].fg};
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
`;
var Meta = styled15.span`
  color: ${COLOR.muted};
  font-size: 12px;
`;
var Foot = styled15.div`
  display: flex;
  justify-content: center;
  padding: 6px;
  border-top: 1px solid ${COLOR.line};
`;
var SentryGroup = ({ group, environment, hits, open, hidden, loadingMore, triage, onToggle, onMore, onTriage, children }) => /* @__PURE__ */ jsxs7(Section, { children: [
  /* @__PURE__ */ jsxs7(Head, { children: [
    /* @__PURE__ */ jsxs7(
      Toggle,
      {
        type: "button",
        "aria-expanded": open,
        onClick: onToggle,
        children: [
          open ? /* @__PURE__ */ jsx7(DownOutlined_default2, { "aria-hidden": "true" }) : /* @__PURE__ */ jsx7(RightOutlined_default2, { "aria-hidden": "true" }),
          /* @__PURE__ */ jsx7(Tile, { $tone: toProjectTone(group.slug), children: group.name.slice(0, 2) }),
          /* @__PURE__ */ jsx7("strong", { children: group.name }),
          /* @__PURE__ */ jsx7(Meta, { children: [group.platform, environment].filter(Boolean).join(" \xB7 ") }),
          /* @__PURE__ */ jsxs7(Meta, { children: [
            group.issues.length,
            hits !== void 0 && hits > group.issues.length ? ` of ${hits}` : "",
            " unresolved"
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx7(Tooltip2, { title: triage.reason, children: /* @__PURE__ */ jsx7(
      Button,
      {
        size: "small",
        icon: /* @__PURE__ */ jsx7(RightCircleOutlined_default2, {}),
        busy: triage.busy,
        disabled: !triage.enabled,
        onClick: onTriage,
        children: "triage project"
      }
    ) })
  ] }),
  open && children,
  open && hidden > 0 && /* @__PURE__ */ jsx7(Foot, { children: /* @__PURE__ */ jsxs7(
    Button,
    {
      kind: "link",
      size: "small",
      busy: loadingMore,
      onClick: onMore,
      children: [
        "+ show ",
        hidden,
        " more"
      ]
    }
  ) })
] });

// src/SentryRow.tsx
const __shared_antd_64 = globalThis.__AGENT_CREW__.shared["antd"];
const { Checkbox, Space, Tooltip: Tooltip3 } = __shared_antd_64;
const __shared_styled_components_65 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled17 = __shared_styled_components_65.default ?? __shared_styled_components_65;

// node_modules/@comobytes/agent-crew-ui/dist/components/StatusDot.js
const __shared_react_jsx_runtime_66 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx11, jsxs: _jsxs6 } = __shared_react_jsx_runtime_66;
const __shared_styled_components_67 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { css: css3, keyframes, styled: styled16 } = __shared_styled_components_67;
var TONE = { live: COLOR.primary, running: COLOR.link, attention: COLOR.warn, failed: COLOR.bad, idle: COLOR.muted };
var ring = keyframes`
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, currentColor 40%, transparent); }
  70%, 100% { box-shadow: 0 0 0 6px transparent; }
`;
var Row3 = styled16.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: ${({ $tone }) => TONE[$tone]};
  font-size: 12px;
`;
var Dot2 = styled16.span`
  width: 8px;
  height: 8px;
  flex: none;
  border-radius: ${RADIUS.round};
  background: currentColor;
  ${({ $pulse }) => $pulse && css3`animation: ${ring} 1.6s infinite;`}
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
var StatusDot = ({ tone, children, pulse = tone === "live" || tone === "running" }) => _jsxs6(Row3, { $tone: tone, children: [_jsx11(Dot2, { $pulse: pulse, "aria-hidden": "true" }), children] });

// src/SentryRow.tsx
const __shared_react_jsx_runtime_68 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx8, jsxs: jsxs8 } = __shared_react_jsx_runtime_68;
var Row4 = styled17.div`
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto auto auto;
  gap: 12px;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid ${COLOR.line};
  background: ${({ $selected }) => $selected ? COLOR.panelActive : "transparent"};
  cursor: pointer;
  &:hover { background: ${({ $selected }) => $selected ? COLOR.panelActive : COLOR.panelRaised}; }
  @media (max-width: 900px) {
    grid-template-columns: auto auto minmax(0, 1fr);
  }
`;
var Main = styled17.div`
  display: grid;
  gap: 2px;
  min-width: 0;
`;
var Line3 = styled17.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  min-width: 0;
`;
var Type = styled17.strong`
  word-break: break-word;
`;
var Muted4 = styled17.span`
  color: ${COLOR.muted};
  font-size: 12px;
  word-break: break-word;
`;
var Counts = styled17.div`
  display: grid;
  min-width: 90px;
  color: ${COLOR.muted};
  font-size: 12px;
  text-align: right;
  @media (max-width: 900px) { display: none; }
`;
var Action = styled17.div`
  display: flex;
  justify-content: flex-end;
  min-width: 130px;
`;
var SparkWrap = styled17.div`
  @media (max-width: 900px) { display: none; }
`;
var toTypeAndMessage = (title) => {
  const at = title.indexOf(": ");
  return at > 0 && at < 60 ? { type: title.slice(0, at), message: title.slice(at + 2) } : { type: title, message: "" };
};
var RowAction = ({ ctx, issue, run, skills, defaultSkill, busy, onTask, onSkill }) => {
  if (run?.state === "running") {
    const open = () => ctx.openRun?.(run.id);
    return /* @__PURE__ */ jsx8(
      Button,
      {
        kind: "text",
        size: "small",
        disabled: !ctx.openRun,
        title: run.title,
        onClick: open,
        children: /* @__PURE__ */ jsxs8(StatusDot, { tone: "running", children: [
          run.title.slice(0, 24),
          " \u2192"
        ] })
      }
    );
  }
  if (run?.state === "done") {
    const label = `\u2713 ${run.title.slice(0, 18)}${run.prUrl ? " \xB7 PR" : ""} \u2192`;
    if (run.prUrl) return /* @__PURE__ */ jsx8(
      Button,
      {
        kind: "link",
        size: "small",
        href: run.prUrl,
        target: "_blank",
        rel: "noreferrer",
        children: label
      }
    );
    const open = () => ctx.openRun?.(run.id);
    return /* @__PURE__ */ jsx8(
      Button,
      {
        kind: "text",
        size: "small",
        disabled: !ctx.openRun,
        onClick: open,
        children: label
      }
    );
  }
  const canSkill = !!ctx.startTask;
  const main = defaultSkill && canSkill ? () => onSkill(defaultSkill) : onTask;
  const mainLabel = defaultSkill && canSkill ? defaultSkill : "task";
  return /* @__PURE__ */ jsxs8(Space.Compact, { children: [
    /* @__PURE__ */ jsx8(Tooltip3, { title: ctx.newTask || defaultSkill && canSkill ? void 0 : "Starting a task needs a newer Agent Crew", children: /* @__PURE__ */ jsx8(
      Button,
      {
        size: "small",
        icon: /* @__PURE__ */ jsx8(RightCircleOutlined_default2, {}),
        busy,
        disabled: !ctx.newTask && !(defaultSkill && canSkill),
        onClick: main,
        children: mainLabel
      }
    ) }),
    /* @__PURE__ */ jsx8(
      SkillDropdown,
      {
        skills,
        enabled: canSkill,
        onPick: onSkill,
        children: ({ disabled }) => /* @__PURE__ */ jsx8(
          IconButton,
          {
            size: 24,
            disabled,
            label: `Run a skill on ${issue.shortId}`,
            icon: /* @__PURE__ */ jsx8(MoreOutlined_default2, {})
          }
        )
      }
    )
  ] });
};
var SentryRow = ({ ctx, issue, selected, checked, run, skills, defaultSkill, busy, onOpen, onCheck, onTask, onSkill }) => {
  const { type, message } = toTypeAndMessage(issue.title);
  return /* @__PURE__ */ jsxs8(
    Row4,
    {
      $selected: selected,
      onClick: onOpen,
      children: [
        /* @__PURE__ */ jsx8(
          Checkbox,
          {
            checked,
            "aria-label": `Select ${issue.shortId}`,
            onClick: (e) => e.stopPropagation(),
            onChange: (e) => onCheck(e.target.checked)
          }
        ),
        /* @__PURE__ */ jsx8(LevelBar, { $level: issue.level }),
        /* @__PURE__ */ jsxs8(Main, { children: [
          /* @__PURE__ */ jsxs8(Line3, { children: [
            /* @__PURE__ */ jsx8(Type, { children: type }),
            message && /* @__PURE__ */ jsx8(Muted4, { children: message })
          ] }),
          /* @__PURE__ */ jsxs8(Line3, { children: [
            /* @__PURE__ */ jsx8(Muted4, { children: issue.shortId }),
            issue.culprit && /* @__PURE__ */ jsx8(Muted4, { children: issue.culprit }),
            /* @__PURE__ */ jsx8(IssueFlags, { issue }),
            issue.level === "fatal" && /* @__PURE__ */ jsx8(Chip, { tone: "violet", children: "fatal" })
          ] })
        ] }),
        /* @__PURE__ */ jsx8(SparkWrap, { children: /* @__PURE__ */ jsx8(
          Spark,
          {
            values: issue.stats,
            label: `Events over ${issue.statsKey || "the period"}`
          }
        ) }),
        /* @__PURE__ */ jsxs8(Counts, { children: [
          /* @__PURE__ */ jsxs8("span", { children: [
            issue.count.toLocaleString(),
            " events \xB7 ",
            issue.userCount.toLocaleString(),
            " users"
          ] }),
          /* @__PURE__ */ jsx8("span", { children: timeAgo(issue.lastSeen) })
        ] }),
        /* @__PURE__ */ jsx8(Action, { onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ jsx8(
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

// src/SentrySkillConfirm.tsx
const __shared_react_69 = globalThis.__AGENT_CREW__.shared["react"];
const { useEffect: useEffect4, useState: useState4 } = __shared_react_69;
const __shared_antd_70 = globalThis.__AGENT_CREW__.shared["antd"];
const { Checkbox: Checkbox2, Input: Input3 } = __shared_antd_70;
const __shared_styled_components_71 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled19 = __shared_styled_components_71.default ?? __shared_styled_components_71;

// node_modules/@comobytes/agent-crew-ui/dist/components/Modal.js
const __shared_react_jsx_runtime_72 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx12 } = __shared_react_jsx_runtime_72;
const __shared_antd_73 = globalThis.__AGENT_CREW__.shared["antd"];
const { Modal: AntModal } = __shared_antd_73;
const __shared_styled_components_74 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { css: css4, styled: styled18 } = __shared_styled_components_74;
var MODAL_WIDTH = { confirm: 400, form: 440, picker: 580, editor: 760 };
var Styled2 = styled18(AntModal)`
  & .ant-modal-container, & .ant-modal-content {
    border: 1px solid ${COLOR.line};
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45);
    ${({ $danger }) => $danger && css4`border-color: ${COLOR.bad};`}
  }
  ${({ $danger }) => $danger && css4`
    & .ant-modal-footer .ant-btn.ant-btn-primary:not(:disabled) { color: ${COLOR.bad}; background: ${COLOR.tintRedBg}; border-color: ${COLOR.bad}; }
  `}
`;
var Modal = ({ size = "form", danger = false, ...rest }) => _jsx12(Styled2, { ...rest, width: MODAL_WIDTH[size], $danger: danger });

// src/SentrySkillConfirm.tsx
const __shared_react_jsx_runtime_75 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx9, jsxs: jsxs9 } = __shared_react_jsx_runtime_75;
var Field = styled19.label`
  display: grid;
  gap: 4px;
  margin-top: 12px;
  color: ${COLOR.text2};
  font-size: 12px;
`;
var Summary = styled19.div`
  padding: 8px 12px;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.control};
  background: ${COLOR.inset};
  color: ${COLOR.text};
  white-space: pre-line;
  word-break: break-word;
`;
var Note = styled19.div`
  margin-top: 12px;
  color: ${COLOR.muted};
  font-size: 12px;
`;
var Warn = styled19.span`
  color: ${COLOR.warn};
`;
var SkillConfirm = ({ skill, summary, repo, sessions, defaultFor, onCancel, onRun }) => {
  const [repoText, setRepoText] = useState4(repo);
  const [makeDefault, setMakeDefault] = useState4(false);
  useEffect4(() => {
    setRepoText(repo);
    setMakeDefault(false);
  }, [skill, repo]);
  const missingRepo = !repoText.trim();
  const canRun = !missingRepo;
  const run = () => {
    if (canRun) onRun({ repo: repoText.trim(), makeDefault });
  };
  const handleKey = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run();
  };
  return /* @__PURE__ */ jsx9(
    Modal,
    {
      open: true,
      size: "picker",
      title: `Run ${skill}`,
      okText: "run skill \u2318\u21B5",
      okButtonProps: { disabled: !canRun },
      onOk: run,
      onCancel,
      destroyOnHidden: true,
      children: /* @__PURE__ */ jsxs9(
        "div",
        {
          role: "presentation",
          onKeyDown: handleKey,
          children: [
            /* @__PURE__ */ jsx9(Summary, { children: summary }),
            /* @__PURE__ */ jsxs9(Field, { children: [
              "repo ",
              missingRepo && /* @__PURE__ */ jsx9(Warn, { children: "no repository is mapped for this project: enter one (or set it in Settings \u2192 Plugins \u2192 Sentry)" }),
              /* @__PURE__ */ jsx9(
                Input3,
                {
                  value: repoText,
                  placeholder: "/Users/me/project",
                  onChange: (e) => setRepoText(e.target.value)
                }
              )
            ] }),
            defaultFor && /* @__PURE__ */ jsx9(Field, { children: /* @__PURE__ */ jsxs9(
              Checkbox2,
              {
                checked: makeDefault,
                onChange: (e) => setMakeDefault(e.target.checked),
                children: [
                  "use this skill as the default for ",
                  defaultFor,
                  " (the task button runs it)"
                ]
              }
            ) }),
            /* @__PURE__ */ jsxs9(Note, { children: [
              sessions > 1 ? `starts ${sessions} sessions` : "starts a session",
              " right away, in its own worktree (a skill from the repo must be committed) \xB7 shows up in Run"
            ] })
          ]
        }
      )
    }
  );
};

// node_modules/@comobytes/agent-crew-ui/dist/components/ButtonGroup.js
const __shared_styled_components_76 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled20 } = __shared_styled_components_76;
var ButtonGroup = styled20.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

// node_modules/@comobytes/agent-crew-ui/dist/components/EmptyState.js
const __shared_react_jsx_runtime_77 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx13, jsxs: _jsxs7 } = __shared_react_jsx_runtime_77;
const __shared_styled_components_78 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled21 } = __shared_styled_components_78;
var Box3 = styled21.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px 16px;
  border: 1px dashed ${COLOR.lineStrong};
  border-radius: ${RADIUS.modal};
  text-align: center;
`;
var Icon3 = styled21.div`
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 1px dashed ${COLOR.primary};
  border-radius: ${RADIUS.modal};
  color: ${COLOR.primary};
  font-size: 18px;
`;
var Command = styled21.div`
  font: 12px ${MONO};
  color: ${COLOR.muted};
  overflow-wrap: anywhere;
`;
var Title4 = styled21.h2`
  margin: 0;
  color: ${COLOR.text};
  font: 700 15px ${MONO};
`;
var Help = styled21.p`
  max-width: 46ch;
  margin: 0;
  font-size: 12px;
  color: ${COLOR.text2};
`;
var EmptyState = ({ title, help, action, icon, command }) => _jsxs7(Box3, { children: [icon && _jsx13(Icon3, { "aria-hidden": "true", children: icon }), command && _jsxs7(Command, { children: ["$ ", command] }), _jsx13(Title4, { children: title }), _jsx13(Help, { children: help }), action] });

// node_modules/@comobytes/agent-crew-ui/dist/components/ListSkeleton.js
const __shared_react_jsx_runtime_79 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx15, jsxs: _jsxs8 } = __shared_react_jsx_runtime_79;
const __shared_styled_components_80 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled23 } = __shared_styled_components_80;

// node_modules/@comobytes/agent-crew-ui/dist/components/Skeleton.js
const __shared_react_jsx_runtime_81 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: _jsx14 } = __shared_react_jsx_runtime_81;
const __shared_antd_82 = globalThis.__AGENT_CREW__.shared["antd"];
const { Skeleton: Skeleton2 } = __shared_antd_82;
const __shared_styled_components_83 = globalThis.__AGENT_CREW__.shared["styled-components"];
const { styled: styled22 } = __shared_styled_components_83;
var Block2 = styled22.div`
  width: ${({ $width }) => typeof $width === "number" ? `${$width}px` : $width};
  max-width: 100%;
  flex-shrink: 0;
  /* Repeated classes: AntD injects its styles later. */
  & .ant-skeleton.ant-skeleton { display: block; width: 100%; }
  & .ant-skeleton.ant-skeleton .ant-skeleton-input.ant-skeleton-input {
    display: block;
    width: 100%;
    min-width: 0;
    height: ${({ $height }) => $height}px;
    border-radius: ${({ $shape }) => RADIUS[$shape]};
    animation-duration: 1.6s;
    animation-timing-function: linear;
  }
  @media (prefers-reduced-motion: reduce) {
    & .ant-skeleton.ant-skeleton .ant-skeleton-input.ant-skeleton-input {
      animation: none;
      background: color-mix(in srgb, ${COLOR.panelRaised} 60%, ${COLOR.inset});
    }
  }
`;
var SkeletonBlock = ({ width = "100%", height = 10, shape = "line" }) => _jsx14(Block2, { $width: width, $height: height, $shape: shape, "aria-hidden": "true", children: _jsx14(Skeleton2.Input, { active: true, block: true }) });
var Region = styled22.div`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap}px;
  min-width: 0;
`;
var SkeletonRegion = ({ gap = 14, children }) => _jsx14(Region, { $gap: gap, role: "status", "aria-label": "Loading", "aria-busy": "true", children });
var SkeletonCard = styled22.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 16px;
  background: ${COLOR.panel};
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
`;
var SkeletonGrid = styled22.div`
  display: grid;
  grid-template-columns: ${({ $cols }) => $cols};
  gap: 16px;
  align-items: start;
  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

// node_modules/@comobytes/agent-crew-ui/dist/components/ListSkeleton.js
var Rows = styled23.div`
  background: ${COLOR.panel};
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
`;
var Row5 = styled23.div`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 44px;
  padding: 0 16px;
  & + & { border-top: 1px solid ${COLOR.line}; }
`;
var Name = styled23.div`
  flex: 1;
  min-width: 0;
`;
var ListSkeleton = ({ rows = 4 }) => _jsx15(SkeletonRegion, { children: _jsx15(Rows, { children: Array.from({ length: rows }, (_, i) => _jsxs8(Row5, { children: [_jsx15(Name, { children: _jsx15(SkeletonBlock, { width: "55%" }) }), _jsx15(SkeletonBlock, { width: 44, height: 18, shape: "chip" }), _jsx15(SkeletonBlock, { width: 56 })] }, i)) }) });

// src/SentryStates.tsx
const __shared_styled_components_84 = globalThis.__AGENT_CREW__.shared["styled-components"];
const styled24 = __shared_styled_components_84.default ?? __shared_styled_components_84;
const __shared_react_jsx_runtime_85 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { Fragment: Fragment4, jsx: jsx10, jsxs: jsxs10 } = __shared_react_jsx_runtime_85;
var Code2 = styled24.code`
  color: ${COLOR.text};
`;
var Step = styled24.span`
  display: block;
  margin-top: 8px;
`;
var SetupState = ({ reason }) => /* @__PURE__ */ jsx10(
  EmptyState,
  {
    command: "sentry login",
    title: "Connect Sentry to see your errors here",
    help: /* @__PURE__ */ jsxs10(Fragment4, { children: [
      reason && /* @__PURE__ */ jsx10(Step, { children: reason }),
      /* @__PURE__ */ jsx10(Step, { children: "In Settings \u2192 Plugins \u2192 Sentry, fill in the Sentry base URL and Organization slug." }),
      /* @__PURE__ */ jsxs10(Step, { children: [
        "The auth token needs the ",
        /* @__PURE__ */ jsx10(Code2, { children: "event:read" }),
        ", ",
        /* @__PURE__ */ jsx10(Code2, { children: "project:read" }),
        " and ",
        /* @__PURE__ */ jsx10(Code2, { children: "org:read" }),
        " scopes."
      ] }),
      /* @__PURE__ */ jsx10(Step, { children: "Default project (optional) and Project \u2192 repository tell tasks and skills where to run." }),
      /* @__PURE__ */ jsx10(Step, { children: "The token is stored on this machine and never sent to the browser." })
    ] })
  }
);
var LoadingRows = () => /* @__PURE__ */ jsx10(ListSkeleton, { rows: 4 });
var MESSAGES = {
  token: "Sentry rejected the token (401). Create a new one and save it in Settings \u2192 Plugins \u2192 Sentry.",
  scope: "The token is missing a scope.",
  unreachable: "Sentry cannot be reached.",
  other: "Sentry could not be read."
};
var FailureAlert = ({ message, lastLoaded, onRetry }) => {
  const kind = toFailureKind(message);
  return /* @__PURE__ */ jsxs10(
    Banner,
    {
      live: true,
      tone: "bad",
      title: MESSAGES[kind],
      actions: /* @__PURE__ */ jsx10(
        Button,
        {
          size: "small",
          onClick: onRetry,
          children: "retry"
        }
      ),
      children: [
        /* @__PURE__ */ jsx10("div", { children: message }),
        kind === "unreachable" && /* @__PURE__ */ jsxs10("div", { children: [
          lastLoaded ? `Showing the last loaded list from ${timeAgo(new Date(lastLoaded).toISOString())}. ` : "",
          "Check the base URL in Settings \u2192 Plugins \u2192 Sentry."
        ] })
      ]
    }
  );
};
var toProjectsText = (projects) => projects.length > 1 ? "the picked projects" : projects[0] ?? "any project";
var EmptyState2 = ({ projects, period, seenIn14d, onFourteenDays, onAllProjects }) => /* @__PURE__ */ jsx10(
  EmptyState,
  {
    title: `No unresolved errors in ${toProjectsText(projects)} in the last ${period}`,
    help: seenIn14d && period !== "14d" ? `${seenIn14d} were seen in the last 14 days.` : "New errors show up here when Sentry reports them.",
    action: /* @__PURE__ */ jsxs10(ButtonGroup, { children: [
      period !== "14d" && /* @__PURE__ */ jsx10(
        Button,
        {
          size: "small",
          onClick: onFourteenDays,
          children: "show 14d"
        }
      ),
      !!projects.length && /* @__PURE__ */ jsx10(
        Button,
        {
          size: "small",
          onClick: onAllProjects,
          children: "all projects"
        }
      )
    ] })
  }
);

// src/sentry.host.ts
var FALLBACK_SKILLS = [
  { name: "sentry-issue-triage", description: "Investigate one Sentry issue" },
  { name: "sentry-daily-triage", description: "Triage the unresolved issues of a project" }
];

// src/sentry.prefs.ts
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

// src/SentryTab.tsx
const __shared_react_jsx_runtime_86 = globalThis.__AGENT_CREW__.shared["react/jsx-runtime"];
const { jsx: jsx11, jsxs: jsxs11 } = __shared_react_jsx_runtime_86;
var MORE_ROWS = 20;
var TRIAGE_SKILL = "sentry-daily-triage";
var Page = styled25.div`
  display: grid;
  gap: 16px;
`;
var Muted5 = styled25.span`
  color: ${COLOR.muted};
  font-size: 12px;
`;
var Actions3 = styled25.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
`;
var AccountRow = styled25.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: stretch;
  justify-content: flex-end;
  /* The large chip has the height of a default button; this one is large. */
  & > span { height: auto; }
`;
var SyncRow = styled25.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: flex-end;
`;
var Body2 = styled25.div`
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  @media (max-width: 800px) { grid-template-columns: minmax(0, 1fr); }
`;
var Main2 = styled25.div`
  display: grid;
  gap: 12px;
  min-width: 0;
`;
var Toolbar = styled25.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;
var Search = styled25.div`
  flex: 1 1 220px;
`;
var Bulk = styled25.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid ${COLOR.tintAccentLine};
  border-radius: ${RADIUS.card};
  background: ${COLOR.tintAccentBg};
`;
var toParams = (f, projectSlugs = [], cursor) => {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  for (const e of f.environments) p.append("environment", e);
  p.set("period", f.period);
  p.set("sort", f.sort);
  for (const slug of projectSlugs) p.append("project", slug);
  if (cursor) p.set("cursor", cursor);
  return p;
};
var toKey = (project) => project.toLowerCase();
var SentryTab = ({ ctx: baseCtx }) => {
  const ctx = baseCtx;
  const [status, setStatus] = useState5(null);
  const [projects, setProjects] = useState5([]);
  const [environments, setEnvironments] = useState5([]);
  const [envReady, setEnvReady] = useState5(false);
  const [pickedProjects, setPickedProjects] = useState5([]);
  const [levels, setLevels] = useState5(DEFAULT_LEVELS);
  const [pickedEnvironments, setPickedEnvironments] = useState5([]);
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
  const [seenIn14d, setSeenIn14d] = useState5();
  const request = useRef3(0);
  const searchRef = useRef3(null);
  const toast = useToast();
  const applicable = toApplicableEnvironments(environments, projects, pickedProjects);
  const activeKey = JSON.stringify(pickedEnvironments.filter((e) => applicable.includes(e)));
  const activeEnvironments = useMemo2(() => JSON.parse(activeKey), [activeKey]);
  const filters = useMemo2(() => ({ q, environments: activeEnvironments, period, sort }), [q, activeEnvironments, period, sort]);
  const ready = !!status?.configured;
  const load = useCallback(async () => {
    const mine = ++request.current;
    setLoading(true);
    setFailure(null);
    try {
      const r2 = await ctx.api(`/issues?${toParams(filters, pickedProjects)}`);
      if (mine !== request.current) return;
      setIssues(r2.issues);
      setErrors(r2.errors);
      setHits(r2.hits);
      setCursors(r2.cursors);
      setTruncated(r2.truncated);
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
  }, [ctx, filters, pickedProjects]);
  const loadRuns = useCallback(() => {
    ctx.api("/runs").then((r2) => setRuns(r2.runs)).catch(() => void 0);
  }, [ctx]);
  useEffect5(() => {
    ctx.api("/status").then(setStatus).catch((e) => setStatus({ configured: false, error: e.message, organization: "", projects: [] }));
  }, [ctx]);
  useEffect5(() => {
    if (!ready) return;
    ctx.api("/environments").then((r2) => {
      setEnvironments(r2.environments);
      setPickedEnvironments(toDefaultEnvironments(r2.environments));
    }).catch(() => void 0).finally(() => setEnvReady(true));
    loadRuns();
    ctx.listSkills?.().then((s) => {
      if (s.length) setSkills(s);
    }).catch(() => void 0);
    return ctx.on("runs-changed", loadRuns);
  }, [ready, ctx, loadRuns]);
  useEffect5(() => {
    if (ready && envReady) void load();
  }, [ready, envReady, load]);
  useEffect5(() => {
    if (!ready || !envReady) return;
    ctx.api(`/projects?${toParams(filters)}`).then((r2) => setProjects(r2.projects)).catch(() => setProjects((cur) => cur.map((p) => ({ ...p, unresolved: void 0 }))));
  }, [ready, envReady, ctx, filters]);
  const filtered = useMemo2(() => filterByLevels(issues, levels), [issues, levels]);
  const groups = useMemo2(() => groupByProject(filtered, projects), [filtered, projects]);
  const empty = ready && envReady && !loading && !failure && !filtered.length;
  useEffect5(() => {
    setSeenIn14d(void 0);
    if (!empty || period === "14d") return;
    ctx.api(`/issues?${toParams({ ...filters, period: "14d" }, pickedProjects)}`).then((r2) => setSeenIn14d(Object.values(r2.hits).reduce((n, h) => n + h, 0) || r2.issues.length)).catch(() => void 0);
  }, [empty, ctx, filters, period, pickedProjects]);
  useEffect5(() => {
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
  const readEvent = async (issue) => ctx.api(`/issue?ref=${encodeURIComponent(issue.id)}`).catch((e) => ({ event: void 0, eventError: e.message }));
  const openNewTask = async (issue, event, note) => {
    if (!ctx.newTask) return;
    const key = `task:${issue.id}`;
    markBusy(key, true);
    try {
      let ev = event;
      let why = note;
      if (!ev && !why) {
        const r2 = await readEvent(issue);
        ev = r2.event;
        why = r2.eventError;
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
  const execute = async (skill, issuesToRun, repo, projectSlug) => {
    if (!ctx.startTask) return;
    const keys = projectSlug ? [`triage:${projectSlug}`] : issuesToRun.map((i) => `skill:${i.id}`);
    keys.forEach((k) => markBusy(k, true));
    try {
      const options = toSkillOptions(skill, repo);
      if (projectSlug) {
        const loaded = issues.filter((i) => toKey(i.project.slug) === toKey(projectSlug));
        await ctx.startTask(toTriageTaskFromProject(projectSlug, loaded, hits[projectSlug] ?? loaded.length), options);
      } else {
        for (const i of issuesToRun) {
          const r2 = await readEvent(i);
          await ctx.startTask(toSkillTaskFromIssue(i, r2.event, r2.eventError), options);
          setChecked((cur) => cur.filter((id) => id !== i.id));
        }
      }
    } catch (e) {
      toast.error(`Could not run ${skill}: ${e.message}`);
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
      const r2 = await ctx.api(`/issues?${toParams(filters, [slug], cursor)}`);
      setIssues((cur) => [...cur, ...r2.issues.filter((i) => !cur.some((c) => c.id === i.id))]);
      setCursors((cur) => {
        const next = { ...cur };
        if (r2.nextCursor) next[slug] = r2.nextCursor;
        else delete next[slug];
        return next;
      });
    } catch (e) {
      toast.error(e.message);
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
  const handleSearch = (value) => {
    setQDraft(value);
    if (!value) setQ("");
  };
  if (!status) return null;
  if (!status.configured) return /* @__PURE__ */ jsxs11(Page, { children: [
    /* @__PURE__ */ jsx11(
      PageHeader,
      {
        command: "agent-crew --plugin --sentry",
        title: "Sentry",
        description: "Unresolved errors per project, each one click from a task."
      }
    ),
    /* @__PURE__ */ jsx11(SetupState, { reason: status.error })
  ] });
  const host = status.baseUrl ? new URL(status.baseUrl).host : "";
  const selectedIssue = issues.find((i) => i.id === selected);
  const pickedIssues = issues.filter((i) => checked.includes(i.id));
  const confirmRepo = pending ? pending.project ? repoFor(pending.project) : [...new Set(pending.issues.map((i) => repoFor(i.project.slug) ?? ""))].length === 1 ? repoFor(pending.issues[0].project.slug) : void 0 : void 0;
  const confirmProjects = pending ? [...new Set(pending.issues.map((i) => i.project.slug))] : [];
  const handleRun = (v) => {
    if (!pending) return;
    if (v.makeDefault && confirmProjects.length === 1) writeDefaultSkill(confirmProjects[0], pending.skill);
    void execute(pending.skill, pending.issues, v.repo, pending.project);
    setPending(null);
  };
  return /* @__PURE__ */ jsxs11(Page, { children: [
    /* @__PURE__ */ jsx11(
      PageHeader,
      {
        command: "agent-crew --plugin --sentry",
        title: "Sentry",
        description: "Unresolved errors per project, each one click from a task.",
        children: /* @__PURE__ */ jsxs11(Actions3, { children: [
          /* @__PURE__ */ jsxs11(AccountRow, { children: [
            /* @__PURE__ */ jsxs11(Chip, { large: true, children: [
              status.organization,
              host ? ` \xB7 ${host}` : ""
            ] }),
            /* @__PURE__ */ jsx11(
              Button,
              {
                size: "large",
                href: `${status.baseUrl}/organizations/${status.organization}/issues/`,
                target: "_blank",
                rel: "noreferrer",
                children: "open in Sentry \u2197"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs11(SyncRow, { children: [
            lastLoaded && /* @__PURE__ */ jsxs11(Muted5, { children: [
              "synced ",
              timeAgo(new Date(lastLoaded).toISOString())
            ] }),
            /* @__PURE__ */ jsx11(
              Button,
              {
                size: "large",
                busy: loading,
                onClick: () => void load(),
                children: "resync"
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxs11(Body2, { children: [
      /* @__PURE__ */ jsx11(
        SentrySidebar,
        {
          projects,
          picked: pickedProjects,
          levels,
          issues,
          pickedEnvironments: activeEnvironments,
          environments: applicable,
          onProjects: setPickedProjects,
          onLevels: setLevels,
          onEnvironments: setPickedEnvironments
        }
      ),
      /* @__PURE__ */ jsxs11(Main2, { children: [
        /* @__PURE__ */ jsxs11(Toolbar, { children: [
          /* @__PURE__ */ jsx11(Search, { children: /* @__PURE__ */ jsx11(
            SearchInput,
            {
              ref: searchRef,
              hint: "/",
              placeholder: "search is:unresolved errors",
              value: qDraft,
              onValue: handleSearch,
              onPressEnter: commitSearch,
              onBlur: commitSearch
            }
          ) }),
          /* @__PURE__ */ jsx11(
            Segmented,
            {
              "aria-label": "Period",
              value: period,
              options: [...PERIOD_OPTIONS],
              onChange: (v) => setPeriod(String(v))
            }
          ),
          /* @__PURE__ */ jsx11(
            Select,
            {
              "aria-label": "Sort",
              value: sort,
              options: SORT_OPTIONS.map((o) => ({ value: o.value, label: `sort: ${o.label}` })),
              onChange: setSort
            }
          )
        ] }),
        !!checked.length && /* @__PURE__ */ jsxs11(Bulk, { children: [
          /* @__PURE__ */ jsxs11("strong", { children: [
            checked.length,
            " selected"
          ] }),
          /* @__PURE__ */ jsx11(
            SkillDropdown,
            {
              skills,
              enabled: !!ctx.startTask,
              onPick: (s) => setPending({ skill: s, issues: pickedIssues }),
              children: ({ disabled }) => /* @__PURE__ */ jsxs11(
                Button,
                {
                  size: "small",
                  disabled,
                  icon: /* @__PURE__ */ jsx11(DownOutlined_default2, {}),
                  iconPlacement: "end",
                  children: [
                    "run skill on ",
                    checked.length
                  ]
                }
              )
            }
          ),
          /* @__PURE__ */ jsxs11(
            Button,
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
          /* @__PURE__ */ jsx11(
            Button,
            {
              size: "small",
              kind: "text",
              onClick: () => setChecked([]),
              children: "esc"
            }
          )
        ] }),
        failure && /* @__PURE__ */ jsx11(
          FailureAlert,
          {
            message: failure,
            lastLoaded,
            onRetry: () => void load()
          }
        ),
        errors.map((e) => /* @__PURE__ */ jsx11(
          Banner,
          {
            tone: "warn",
            title: `${e.project}: ${e.message}`
          },
          e.project
        )),
        truncated && /* @__PURE__ */ jsx11(
          Banner,
          {
            tone: "info",
            title: "Some projects have more issues than shown. Pick a project, or use + show more in its section."
          }
        ),
        loading && !issues.length && /* @__PURE__ */ jsx11(LoadingRows, {}),
        empty && /* @__PURE__ */ jsx11(
          EmptyState2,
          {
            projects: pickedProjects,
            period,
            seenIn14d,
            onFourteenDays: () => setPeriod("14d"),
            onAllProjects: () => setPickedProjects([])
          }
        ),
        groups.map((g) => {
          const visible = shown[g.slug] ?? (pickedProjects.length === 1 ? 25 : ROWS_SHOWN);
          const rows = g.issues.slice(0, visible);
          const total = hits[g.slug] ?? g.issues.length;
          const triageKey = `triage:${g.slug}`;
          const triageRun = runs[triageKey];
          const canTriage = !!ctx.startTask && triageRun?.state !== "running";
          return /* @__PURE__ */ jsx11(
            SentryGroup,
            {
              group: g,
              environment: activeEnvironments.join(", "),
              hits: total,
              open: !closed.includes(g.slug),
              hidden: Math.max(0, total - rows.length),
              loadingMore: loadingMore.includes(g.slug),
              triage: {
                enabled: canTriage && !launching.includes(triageKey),
                busy: launching.includes(triageKey) || triageRun?.state === "running",
                reason: ctx.startTask ? triageRun?.state === "running" ? "Triage is already running for this project" : void 0 : "Running a skill needs a newer Agent Crew"
              },
              onToggle: () => toggleGroup(g.slug),
              onMore: () => showMore(g.slug, g.issues.length),
              onTriage: () => handleTriage(g.slug),
              children: rows.map((i) => /* @__PURE__ */ jsx11(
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
                  onTask: () => void openNewTask(i),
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
    /* @__PURE__ */ jsx11(
      Drawer,
      {
        open: !!selectedIssue,
        onClose: () => setSelected(null),
        width: "min(720px, 100vw)",
        destroyOnHidden: true,
        title: selectedIssue?.shortId ?? "Issue",
        children: selectedIssue && /* @__PURE__ */ jsx11(
          SentryDetail,
          {
            ctx,
            issue: selectedIssue,
            skills,
            onTask: (i, ev, note) => void openNewTask(i, ev, note),
            onSkill: (s, i) => handleSkill(s, [i])
          }
        )
      }
    ),
    pending && /* @__PURE__ */ jsx11(
      SkillConfirm,
      {
        skill: pending.skill,
        summary: pending.project ? `Unresolved errors of ${pending.project} (the task lists the ones loaded in the tab)` : pending.issues.map((i) => `${i.shortId}: ${i.title}`).join("\n"),
        repo: confirmRepo ?? "",
        sessions: pending.project ? 1 : pending.issues.length,
        defaultFor: confirmProjects.length === 1 && !pending.project ? confirmProjects[0] : null,
        onCancel: () => setPending(null),
        onRun: handleRun
      }
    )
  ] });
};

// src/web.tsx
var web_default = defineWebPlugin({ Tab: SentryTab, NewTask: SentryNewTask });
export {
  web_default as default
};
