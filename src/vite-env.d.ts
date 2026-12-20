/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional form endpoint (for example, a Formspree form URL). Never put secrets in VITE_* variables. */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
