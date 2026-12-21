# Backloop

Backloop provides the TLS certificate pack used by Feather's local HTTPS installation server. WARNING CURRENTLY BROKEN

## Feather integration

Feather requests:

`https://backloop-api.noahthegamer21.workers.dev/pack.json`

The response must contain:

- `cert`
- `ca`
- `key1` and `key2` (Feather concatenates these into the PEM private key)
- `info.issuer.commonName`
- `info.domains.commonName`

The Worker implementation is in [worker.js](./worker.js). It reads certificate material from Cloudflare Worker secrets; do not commit certificates or private keys to this repository.

## Required Cloudflare Worker secrets

Configure these secrets on the `backloop-api` Worker:

- `BACKLOOP_CERT` — leaf certificate PEM
- `BACKLOOP_CA` — CA/intermediate certificate PEM expected by the server
- `BACKLOOP_PRIVATE_KEY` — matching TLS private key PEM
- `BACKLOOP_ISSUER_CN` — certificate issuer common name
- `BACKLOOP_DOMAIN_CN` — certificate subject common name (for example, the wildcard hostname)

The public `/pack.json` route intentionally returns HTTP 503 until all five values exist. `/api/status` remains available and reports whether the pack is configured.

## Important security note

Feather's built-in downloader requests the pack without an authentication token. Therefore, once configured, `/pack.json` is publicly readable, including the TLS private key. Use only a dedicated TLS certificate/key pair for the Backloop hostname; never use an Apple code-signing certificate, a `.p12` signing identity, or any credential used to sign apps. Anyone who can fetch the pack can copy that TLS key and impersonate the covered hostname until the certificate is revoked or expires.

## Website

Live website: https://noah67892.github.io/backloop-replacement/

The GitHub Pages dashboard checks the API and can inspect a public certificate file locally in the browser. It does not upload certificate files or expose private keys.
