import { defineWebPlugin } from '@agent-crew/plugin-sdk/web';
import { SentryNewTask } from './SentryNewTask';
import { SentryTab } from './SentryTab';

export default defineWebPlugin({ Tab: SentryTab, NewTask: SentryNewTask });
