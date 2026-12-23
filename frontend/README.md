# GPUStack UI

Browser console for [GPUStack](https://github.com/gpustack/gpustack). The
source lives in this repository under `frontend/`; the backend build copies its
`dist/` output into `gpustack/ui/` and serves it at `/`.

## Prerequisites

1. [Node.js](https://nodejs.org/en) 22 (see `.nvmrc`, includes NPM/corepack).
2. [pnpm](https://pnpm.io/installation#using-npm) 9.3.0 (matches
   `package.json#packageManager`).

```sh
corepack enable
```

## Install dependencies

```sh
cd frontend
pnpm install --frozen-lockfile
```

## Usage

1. Run the development server (at http://localhost:9000):

```sh
pnpm dev
```

2. Build release assets:

```sh
pnpm build
```

The build output is `frontend/dist/`. `hack/install.sh` (Unix) and
`hack/windows/install.ps1` (Windows) build it from this directory and copy it
into `gpustack/ui/` during `make build`. In container builds, `pack/Dockerfile`
builds the UI in its own Node stage and mounts `dist/` into the GPUStack stage.
Set `UI_BUILD_FROM_SOURCE=false` to fall back to downloading prebuilt release
assets instead.

## Testing

Run all Node.js tests, or select files and directories relative to this
directory:

```sh
pnpm test
pnpm test src/pages/llmodels
pnpm test src/pages/billing
```

Tests named `*.test.ts`, `*.test.tsx`, `*.test.mts`, or `*.test.mjs` under
`src/` and `scripts/` are discovered automatically. Adding a test does not
require changing `package.json`.

UI interaction tests in this suite use React and JSDOM, with mocked dependencies
and APIs. They run inside Node.js without starting a browser, frontend server,
or live backend.

The runner enables import conditions and module mocking only for `*.test.mts`,
so ordinary tests keep their default dependency resolution. Any failing test or
unmatched input path causes a nonzero exit code.
