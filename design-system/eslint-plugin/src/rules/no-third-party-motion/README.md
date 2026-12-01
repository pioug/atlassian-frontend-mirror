Do not import a third-party motion package. Use Atlassian Design System motion tokens and
components.

The rule reports an `import` whose module specifier is one of these exact strings:

- `framer-motion`, `motion`, `motion/react`
- `lottie-react`, `lottie-web`, `react-lottie`
- `gsap`
- `@react-spring/web`, `react-spring`
- `react-transition-group`, `react-transition-group/Transition`

A package whose name only starts with one of these strings is not reported. `require()` and dynamic
`import()` are not selected.

## Examples

Incorrect:

```js
import { motion } from 'motion/react';
```

Correct:

```js
import Motion from '@atlaskit/motion/entering/motion';
```
