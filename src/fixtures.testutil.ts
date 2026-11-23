export const rawIssue = (n: number, extra: Record<string, unknown> = {}) => ({
  id: String(1000 + n), shortId: `WEB-${n}`, title: `TypeError ${n}`, culprit: 'formatRow(src/PriceGrid.tsx)', level: 'error', status: 'unresolved',
  count: String(n * 100), userCount: n * 10, firstSeen: '2026-11-20T10:00:00Z', lastSeen: `2026-11-23T1${n}:00:00Z`,
  permalink: `https://sentry.io/organizations/acme/issues/${1000 + n}/`, project: { id: '7', slug: 'web', name: 'Web' }, ...extra,
});

export const rawEvent = {
  eventID: 'abc123', dateCreated: '2026-11-23T12:00:00Z', title: 'TypeError: Cannot read properties of undefined', message: '', platform: 'javascript',
  entries: [{
    type: 'exception',
    data: {
      values: [{
        type: 'TypeError', value: "Cannot read properties of undefined (reading 'price')",
        stacktrace: {
          frames: [
            { filename: 'node_modules/react-dom/index.js', function: 'render', lineNo: 9, inApp: false },
            { filename: 'src/PriceGrid.tsx', function: 'formatRow', lineNo: 42, colNo: 7, inApp: true, context: [[41, 'const rows = f();'], [42, 'label: r.offer.price.toFixed(2),'], [43, 'region: r.region,'], [50, 'far away']] },
          ],
        },
      }],
    },
  }],
  tags: [{ key: 'environment', value: 'production' }, { key: 'release', value: 'web@2.41.0' }],
};
