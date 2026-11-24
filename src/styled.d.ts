import type { GlobalToken } from 'antd/es/theme/interface';

declare module 'styled-components' {
  /** AntD design tokens, as the host provides them to every styled component. */
  export interface DefaultTheme { token: GlobalToken }
}
