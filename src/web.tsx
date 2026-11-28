import { defineWebPlugin } from '@comobytes/agent-crew-sdk/web';
import { SentryNewTask } from './SentryNewTask';
import { SentryTab } from './SentryTab';

export default defineWebPlugin({ Tab: SentryTab, NewTask: SentryNewTask });
