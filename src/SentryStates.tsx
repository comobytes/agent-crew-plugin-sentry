import { ButtonGroup } from '@comobytes/agent-crew-ui/ButtonGroup';
import { EmptyState as BaseEmptyState } from '@comobytes/agent-crew-ui/EmptyState';
import { ListSkeleton } from '@comobytes/agent-crew-ui/ListSkeleton';
import styled from 'styled-components';
import { Banner } from '@comobytes/agent-crew-ui/Banner';
import { Button } from '@comobytes/agent-crew-ui/Button';
import { COLOR } from '@comobytes/agent-crew-ui/theme/tokens';
import { timeAgo } from './SentryBits';
import { toFailureKind } from './sentry.view';

const Code = styled.code`
  color: ${COLOR.text};
`;
const Step = styled.span`
  display: block;
  margin-top: 8px;
`;

/** Shown while no Sentry token or organization is set. Settings are saved in Settings → Plugins, not here. */
type SetupStateProps = { reason?: string };

export const SetupState = ({ reason }: SetupStateProps) => (
  <BaseEmptyState
    command="sentry login"
    title="Connect Sentry to see your errors here"
    help={(
      <>
        {reason && <Step>{reason}</Step>}
        <Step>In Settings → Plugins → Sentry, fill in the Sentry base URL and Organization slug.</Step>
        <Step>The auth token needs the <Code>event:read</Code>, <Code>project:read</Code> and <Code>org:read</Code> scopes.</Step>
        <Step>Default project (optional) and Project → repository tell tasks and skills where to run.</Step>
        <Step>The token is stored on this machine and never sent to the browser.</Step>
      </>
    )}
  />
);

export const LoadingRows = () => <ListSkeleton rows={4} />;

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
    <Banner
      live
      tone="bad"
      title={MESSAGES[kind]}
      actions={<Button
        size="small"
        onClick={onRetry}
               >retry</Button>}
    >
      <div>{message}</div>
      {kind === 'unreachable' && <div>{lastLoaded ? `Showing the last loaded list from ${timeAgo(new Date(lastLoaded).toISOString())}. ` : ''}Check the base URL in Settings → Plugins → Sentry.</div>}
    </Banner>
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
  <BaseEmptyState
    title={`No unresolved errors in ${project ?? 'any project'} in the last ${period}`}
    help={seenIn7d && period !== '7d' ? `${seenIn7d} were seen in the last 7 days.` : 'New errors show up here when Sentry reports them.'}
    action={(
      <ButtonGroup>
        {period !== '7d' && <Button
          size="small"
          onClick={onSevenDays}
                            >show 7d</Button>}
        {project && <Button
          size="small"
          onClick={onAllProjects}
                    >all projects</Button>}
      </ButtonGroup>
    )}
  />
);
