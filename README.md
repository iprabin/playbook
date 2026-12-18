# react-native-playbook

Plug-and-play component preview and playground for React Native and Expo. Point a CLI at your components barrel, render one `<Playbook>` screen, and get a browsable gallery with live prop controls and an expression playground, with no stories to write.

## Install

```sh
npm i react-native-playbook
npm i react-native-gesture-handler react-native-reanimated react-native-safe-area-context
```

Peers: `react`, `react-native`, the three packages above, and optionally `typescript` (needed by the CLI).

## Quick start

1. Generate metadata from your components barrel:

   ```sh
   npx playbook generate --entry src/components/index.ts
   ```

   This writes `src/components/playbook.generated.ts` (exporting `componentMeta`).

2. Render it:

   ```tsx
   import { Playbook } from 'react-native-playbook';
   import * as Components from './components';
   import { componentMeta } from './components/playbook.generated';

   export default function App() {
     return <Playbook components={Components} meta={componentMeta} />;
   }
   ```

3. Keep it fresh with a watch script, run next to your dev server:

   ```json
   "start": "trap 'kill 0' EXIT; playbook generate --entry src/components/index.ts --watch & expo start"
   ```

### Grouping

Add a `@group` JSDoc tag to a component to put it in a named section:

```tsx
/**
 * Pressable button.
 * @group Inputs
 */
export function Button() {}
```

### Overrides

Props a JSON control cannot hold (functions, elements, data) can be supplied per component:

```tsx
<Playbook
  components={Components}
  meta={componentMeta}
  overrides={{ List: { data: ['a', 'b'] }, Card: { children: <Text>Hi</Text> } }}
/>
```

## CLI

`playbook generate --entry <file> [flags]`

| Flag         | Meaning                                                      |
| ------------ | ------------------------------------------------------------ |
| `--entry`    | Module whose capitalised exports are the components (required) |
| `--out`      | Output file (default `playbook.generated.ts` next to entry)  |
| `--tsconfig` | tsconfig to use (default: nearest above the entry)           |
| `--check`    | Exit 1 if the output file is stale (for CI)                  |
| `--watch`    | Regenerate when files next to the entry change               |

## Limits

- One `<Playbook>` can be mounted at a time.
- State is session-only; nothing is persisted.
- Playground expressions need Hermes.

## Example

`yarn example start` runs the Expo app in `example/`.

## License

MIT
