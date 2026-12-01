Do not import `SpotlightTransition` from `@atlaskit/onboarding`. Use `SpotlightCard` from
`@atlaskit/spotlight/card`.

The rule reports the import specifier. `import { SpotlightTransition as Transition }` is still
reported, because the imported name is `SpotlightTransition`. JSX usage is not selected.

## Examples

Incorrect:

```js
import { SpotlightTransition } from '@atlaskit/onboarding';
```

Correct:

```js
import { SpotlightCard } from '@atlaskit/spotlight/card';
```
