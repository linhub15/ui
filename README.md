# @linhub/ui

A source-owned React component library built with the shadcn/ui approach, Base UI primitives, Tailwind CSS v4, and pnpm.

The package currently includes `Button`, `FormField`, `Label`, `Link`, and `TextInput`. Components expose their underlying native or Base UI props, accept `className`, and use prefixed CSS variables so the theme is safe to embed in other applications.

## Setup

```sh
pnpm install
pnpm check
```

## Use locally

```tsx
import { Button, FormField, Label, Link, TextInput } from "@linhub/ui";
import "@linhub/ui/styles.css";

export function AccountForm() {
  return (
    <form className="space-y-4">
      <FormField>
        <Label htmlFor="name">Name</Label>
        <TextInput id="name" name="name" placeholder="Ada Lovelace" />
      </FormField>
      <Button type="submit">Save</Button>
      <Link href="/help">Need help?</Link>
    </form>
  );
}
```

Add `class="dark"` to an ancestor to activate the included dark theme. Override any `--ui-*` variable in your application to apply your own brand.

## Component imports

The root entry point is convenient, and each component also has a tree-shakable subpath:

```tsx
import { Button } from "@linhub/ui/button";
import { FormField } from "@linhub/ui/form-field";
import { Label } from "@linhub/ui/label";
import { Link } from "@linhub/ui/link";
import { TextInput } from "@linhub/ui/text-input";
```

## Development

- `pnpm dev` watches the TypeScript package build.
- `pnpm docs` starts the interactive Vite component documentation at `http://localhost:5173`.
- `pnpm build:docs` creates a production documentation build in `docs-dist`.
- `pnpm fmt` formats the complete repository with Oxfmt.
- `pnpm lint` checks the complete repository with Oxlint.
- `pnpm typecheck` validates the public TypeScript API.
- `pnpm build` creates ESM, CommonJS, declarations, sourcemaps, and `dist/styles.css`.
- `pnpm check` checks formatting and lint, then runs typechecking and the complete package build.

The root `components.json` is configured for Shadcn's Base UI-backed `base-nova` style. Use `pnpm dlx shadcn@latest add <component>` as a starting point for additional source-owned components, then adapt the generated source to this package's `--ui-*` theme contract and exports.

## Publishing

The package is intentionally marked `private` until its final npm name is chosen. Before publishing, change `name`, remove `private`, set the intended license and repository metadata, then run:

```sh
pnpm check
pnpm pack --dry-run
```
