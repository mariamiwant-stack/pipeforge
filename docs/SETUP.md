# Setup

## Requirements

- Node.js 18 or newer.
- npm 9 or newer.
- Windows, macOS or Linux.

## Install

```powershell
git clone https://github.com/mariamiwant-stack/pipeforge.git
cd pipeforge
npm.cmd ci
```

`npm.cmd` is the Windows wrapper that bypasses PowerShell execution policy for
`npm.ps1`. On macOS and Linux use `npm ci`.

## Development

```powershell
npm.cmd run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173`.

## Type check

```powershell
npm.cmd run typecheck
```

## Production build

```powershell
npm.cmd run build
npm.cmd run preview
```

The build output is written to `dist/`.

## Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
