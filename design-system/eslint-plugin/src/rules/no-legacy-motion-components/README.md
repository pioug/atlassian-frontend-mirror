`FadeIn`, `SlideIn`, `ZoomIn`, and `ShrinkOut` are deprecated. Use `Motion` from
`@atlaskit/motion/entering/motion`.

The rule reports the import when it comes from a module that starts with `@atlaskit/motion`. A
renamed named import is still reported. A renamed default import is not selected. JSX is not
reported, so a local variable that shadows the import is not reported.

## Examples

Incorrect:

```js
import FadeIn from '@atlaskit/motion/fade-in';
```

Correct:

```js
import Motion from '@atlaskit/motion/entering/motion';
```
