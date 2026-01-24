/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ALCHEMY_API_KEY: string;
  readonly VITE_DEVELOPER_API_KEYS: string;
  readonly VITE_MINTME_OAUTH_CLIENT_ID: string;
  readonly VITE_MINTME_PUBLIC_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
