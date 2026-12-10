# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A plain static site (HTML/CSS/jQuery, no build step, no package manager, no tests) deployed via GitHub Pages at https://toandx.github.io/. Pushing to `main` publishes it. Each feature lives in its own folder with an `index.html` (+ usually a same-named `.js`), so `/note` is served from `note/index.html`.

## Running locally

There is nothing to build. Serve the repo root over HTTP (navbar links and redirects use root-absolute paths like `/login`, so opening files via `file://` or serving a subfolder breaks navigation), e.g.:

```
python -m http.server 8000
```

## Architecture

- **Shared shell — `assets/js/common.js`**: every page includes jQuery, Bootstrap 5.3 (CDN), and `common.js`, and has an empty `<nav id="topNav">`. On `document.ready`, `common.js` injects the navbar HTML, wires logout, and shows login/logout state. New pages must be added to the navbar markup in `commonView.renderNavbar` to be reachable.
- **Backend URL**: `commonConfig.beUrl` in `common.js` (currently a Render-hosted backend; a localhost alternative is commented next to it). Pages call it with `$.ajax` / SockJS (`chat`). Exception: `encode/encode.js` hardcodes the backend URL instead of using `commonConfig`.
- **Auth**: `login/login.js` posts to `/auth/login` and stores the returned `accessToken` JWT in `sessionStorage['jwt']`. Authenticated calls send `Authorization: Bearer <jwt>`. The navbar decodes the JWT payload's `sub` for the "Hello" text. `note/note.js` refreshes the token via `/auth/refresh` on a ~15-minute interval. The backend is on a free tier that cold-starts, which is why login shows a slow-response stopwatch popup and there is `/test/ping` health-check code.
- **Note encoding (`note/note.js`)**: note title/content are LZ-String compressed before sending, stored with prefix `abc:`; `decodeMsg` also still reads legacy Base64 values prefixed `enc:` and plain text. Keep backward compatibility with both formats when changing this.
- **Vendored libraries**: `assets/js/` (jQuery, js-cookie), `kendo/kendo/` (Kendo UI), and `store/` (a standalone Bootstrap template demo with its own jQuery 1.11) are third-party code — avoid editing them.
