# Birdy UI

The docs are the catalog for this source-owned component library. Components are not published
to npm: agents should choose a component in the catalog, then copy or adapt its implementation
from `src/components` and the shared styles from `src/styles.css`.

```sh
pnpm install
pnpm dev
```

Run all documentation and source checks with:

```sh
pnpm check
```

## Source layout

- `src/components` contains the component implementations.
- `src/docs` contains the interactive catalog and usage examples.
- `src/styles.css` contains the shared design tokens and component styles.
