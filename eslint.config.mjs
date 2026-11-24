// Lints this plugin with the Agent Crew rules (AGENT.md): the host's config, with its `web/` rules applied to `src/`.
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const host = process.env.AGENT_CREW_DIR ?? join(homedir(), 'Desktop', 'agent-crew');
const { default: hostConfig } = await import(pathToFileURL(join(host, 'tools', 'lint', 'eslint.config.js')).href);

const retarget = (c) => (c.files ? { ...c, files: c.files.flatMap((f) => (f.startsWith('web/') ? ['src/**/*.{ts,tsx}'] : f.startsWith('server/') ? ['src/**/*.ts'] : [f])) } : c);

export default [
  { ignores: ['server.mjs', 'web.js', 'node_modules/'] },
  ...hostConfig.map(retarget),
];
