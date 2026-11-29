/// <reference types="node" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly BASE_URL: string;
  readonly MODE: string;
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly SSR: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
  readonly dirname?: string;
  readonly url: string;
}

declare module '*.css' {
  const src: string;
  export default src;
}
