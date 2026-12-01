`ExitingPersistence` and `useExitingPersistence` are deprecated. Keep `Motion` mounted and set
`action` to `enter` or `exit`.

The rule reports the import when the module specifier starts with `@atlaskit/motion`. A renamed
import is still reported, because the imported name is `ExitingPersistence` or
`useExitingPersistence`. JSX usage is not reported.

## Examples

Incorrect:

```jsx
import { ExitingPersistence as Exit } from '@atlaskit/motion/exiting-persistence';
```

```jsx
import { useExitingPersistence } from '@atlaskit/motion/exiting-persistence/use-exiting-persistence';
```

Correct:

```jsx
import Motion from '@atlaskit/motion/entering/motion';

<Motion action={isVisible ? 'enter' : 'exit'}>{children}</Motion>;
```
