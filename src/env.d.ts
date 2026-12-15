/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    staff?: import('./lib/auth').SessionInfo | null;
    nonce?: string;
    linkCtx?: (href: string) => string;
    settings?: import('./lib/settings').Settings;
  }
}
