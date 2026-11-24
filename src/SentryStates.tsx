import { Alert, Button, Skeleton } from 'antd';
import styled from 'styled-components';
import { timeAgo } from './SentryBits';
import { toFailureKind } from './sentry.view';

const Box = styled.div`
  display: grid;
  gap: 8px;
  justify-items: start;
  padding: 24px;
  border: 1px dashed ${({ theme }) => theme.token.colorBorder};
  border-radius: ${({ theme }) => theme.token.borderRadiusLG}px;
`;
const Muted = styled.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;
const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;
const Code = styled.code`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;

/** Shown while no Sentry token or organization is set. Settings are saved in Settings → Plugins, not here. */
type SetupStateProps = { reason?: string };

export const SetupState = ({ reason }: SetupStateProps) => (
  <Box>
    <strong>Connect Sentry to see your errors here</strong>
    {reason && <Muted>{reason}</Muted>}
    <Muted>In Settings → Plugins → Sentry, fill in:</Muted>
    <ul>
      <li>Sentry base URL and Organization slug</li>
      <li>Auth token with the <Code>event:read</Code>, <Code>project:read</Code> and <Code>org:read</Code> scopes</li>
      <li>Default project (optional) and Project → repository, so tasks and skills know where to run</li>
    </ul>
    <Muted>The token is stored on this machine and never sent to the browser.</Muted>
  </Box>
);

export const LoadingRows = () => (
  <Box>
    <Skeleton
      active
      paragraph={{ rows: 4 }}
    />
  </Box>
);

const MESSAGES = {
  token: 'Sentry rejected the token (401). Create a new one and save it in Settings → Plugins → Sentry.',
  scope: 'The token is missing a scope.',
  unreachable: 'Sentry cannot be reached.',
  other: 'Sentry could not be read.',
};

type FailureProps = {
  message: string;
  /** When the list on screen was loaded, if there is one. */
  lastLoaded?: number;
  onRetry: () => void;
};

/** The three ways Sentry fails, in words; an unreachable host keeps the last list on screen. */
export const FailureAlert = ({ message, lastLoaded, onRetry }: FailureProps) => {
  const kind = toFailureKind(message);
  return (
    <Alert
      type="error"
      showIcon
      message={MESSAGES[kind]}
      description={(
        <>
          <div>{message}</div>
          {kind === 'unreachable' && <div>{lastLoaded ? `Showing the last loaded list from ${timeAgo(new Date(lastLoaded).toISOString())}. ` : ''}Check the base URL in Settings → Plugins → Sentry.</div>}
        </>
      )}
      action={<Button
        size="small"
        onClick={onRetry}
              >retry</Button>}
    />
  );
};

type EmptyProps = {
  project?: string;
  period: string;
  /** Issues seen in the last 7 days, when known and the period is shorter. */
  seenIn7d?: number;
  onSevenDays: () => void;
  onAllProjects: () => void;
};

export const EmptyState = ({ project, period, seenIn7d, onSevenDays, onAllProjects }: EmptyProps) => (
  <Box>
    <strong>No unresolved errors in {project ?? 'any project'} in the last {period}</strong>
    {!!seenIn7d && period !== '7d' && <Muted>{seenIn7d} were seen in the last 7 days.</Muted>}
    <Actions>
      {period !== '7d' && <Button
        size="small"
        onClick={onSevenDays}
                          >show 7d</Button>}
      {project && <Button
        size="small"
        onClick={onAllProjects}
                  >all projects</Button>}
    </Actions>
  </Box>
);
