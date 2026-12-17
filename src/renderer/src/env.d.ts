/// <reference types="vite/client" />
import type { RendererApi } from '@shared/ipc';

declare module '*.svg' {
  const src: string;
  export default src;
}

declare global {
  interface Window {
    readonly api: RendererApi;
  }
}
