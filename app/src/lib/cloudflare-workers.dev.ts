// Stand-in for the workerd `cloudflare:workers` module.
// vite.config.ts aliases this only while `vite dev` / `vite preview` is serving.
// Production builds keep the real module external so D1 and secrets still bind.
export const env = {};
