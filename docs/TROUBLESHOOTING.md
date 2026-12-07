# Troubleshooting

## `npm` is blocked by PowerShell

Use the Windows wrapper:

```powershell
npm.cmd run dev
```

Or run the underlying command directly.

## `npm ci` fails after changing dependencies

Regenerate the lock file:

```powershell
npm.cmd install
```

Commit the updated `package-lock.json`.

## Build fails with a TypeScript error

Run the type check separately to see the full message:

```powershell
npm.cmd run typecheck
```

Fix the reported type and rebuild.

## Blank page in development

- Check the Vite terminal for a compile error.
- Open the browser console.
- Make sure the dev server is running and the URL includes the correct port.

## Large chunk warning

Vite warns when a chunk exceeds 500 kB. The application ships React Flow,
Framer Motion and JSZip, so the warning is expected. Split the bundle with
dynamic imports if the initial payload becomes a problem.

## Fonts do not load

The UI uses Google Fonts. Without network access the browser falls back to
system fonts; functionality is not affected.
