# My Component Library

```sh
pnpm install
pnpm check
```

## Publishing

The package is intentionally marked `private` until its final npm name is chosen. Before publishing, change `name`, remove `private`, set the intended license and repository metadata, then run:

```sh
pnpm check
pnpm pack --dry-run
```
