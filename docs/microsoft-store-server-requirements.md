# FluencyAI Microsoft Store — server work still required (Louis / VPS)

Client changes in this branch remove every shipped shared AI key. Before Store submission, on api.cosmowhisper.com:

1. **Rotate/revoke the previously shipped FreeLLMAPI key** (it was in the public repo and client bundle — treat as compromised). Louis must do this at the provider; not done in this branch.
2. **Gateway auth**: `POST /v1/chat/completions` must accept the signed-in user's JWT (`Authorization: Bearer <fluency_auth_token>`, which the client now sends when no bring-your-own key is set), validate it against the auth service, and reject anonymous/shared-key calls from Store builds.
3. **Quotas/caps**: per-user daily request + token caps, free-tier model restriction, global spend cap, rate limiting.
4. **Account deletion endpoint**: implement `DELETE /api/auth/me` (client calls it, with PocketBase record-delete fallback) deleting user + progress; verify end-to-end.
5. **Guest/reviewer mode**: decide — either allow limited guest practice server-side, or provide reviewer test account in Partner Center submission notes.
6. Deploy updated client + `privacy.html` to https://api.cosmowhisper.com/tutor/ (privacy URL: /tutor/privacy.html), then package MSIX via PWABuilder with reserved identity MicroMeadow.FluencyAI / CN=E79B034B-3211-490A-96BE-648E426FE339 (Store ID 9MX6BTNZ0TH3), test install/layout/mic/typed fallback on desktop, screenshots 1920x1080.

## How it is pointed at the VPS today (investigated 28 Dec 2026)
- Client default base: `https://api.cosmowhisper.com/v1`; candidates tried in order include same-origin `/tutor/v1`, `/tutor/freellm-gateway/v1`, `/v1`, `/freellm-gateway/v1`, then `api.cosmowhisper.com/v1`, `/fluency/v1`, `/freellm-gateway/v1` (llmConfig.getCandidateGatewayUrls). Calls: `POST {base}/chat/completions`, `GET {base}/models`, OpenAI-compatible, default model `gemini-flash-lite`.
- The hardcoded key is a **FreeLLMAPI unified-router key** (prefix `freellmapi-`), i.e. it authenticates to Louis's own FreeLLMAPI router (locally 127.0.0.1:31415, proxied on VPS), NOT directly to Google. The router holds upstream provider keys/quotas (Gemini/Gemma/OpenRouter per docs/FREELLMAPI_INTEGRATION_GUIDE.md — note that doc also contains the key and must be scrubbed/rotated).
- So removing the client key alone breaks AI unless the VPS route injects it server-side.

## Minimal server route (no client key)
Nginx/reverse-proxy on api.cosmowhisper.com, e.g. `location /tutor/v1/` -> auth subrequest validates FluencyAI JWT via existing `/api/auth/me` (or shared JWT secret), rate-limit per user/IP (e.g. 30 req/min, daily token cap in a small proxy service), strip client Authorization, inject `Authorization: Bearer <NEW rotated FreeLLMAPI key from server env>`, proxy to FreeLLMAPI on 127.0.0.1:31415/v1. Allow only POST chat/completions + GET models, cap max_tokens/model allowlist (gemini-flash-lite), log user id + tokens. Guest/reviewer: either require sign-in (client already sends JWT) or issue short-lived guest token with tiny quota.
