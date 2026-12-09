# Known limitations

- The architecture in `docs/architecture/` is **proposed v1**; decisions D1 to D5 are not yet confirmed.
- No API service exists yet, so the app and admin have nothing to call.
- The Next.js admin is a static placeholder with no authentication. Do not deploy it.
- Mobile E2E (Maestro) and admin E2E (Playwright) are not set up.
- CI builds JavaScript bundles only (`expo export`); native binaries need EAS, which is not configured.
- The baseline migration only enables `pgcrypto`; no tables exist.
