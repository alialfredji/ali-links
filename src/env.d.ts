/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Cloudflare Web Analytics site token. Unset: no analytics. */
  readonly PUBLIC_CF_ANALYTICS_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
