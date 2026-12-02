Spatial, scale, and positional motion needs a reduced-motion alternative on the same style object.
Color, opacity, border, text-decoration, fill, stroke, and box-shadow stay in place so interaction
feedback remains immediate.

A `prefers-reduced-motion: reduce` block counts only when it removes the spatial portion. Removing
the whole transition with `none` is correct for spatial-only motion, and incorrect when a
non-spatial property is part of the same transition. `prefers-reduced-motion: no-preference` can
hold spatial motion on its own. It cannot be the only place a non-spatial transition runs.

The alternative is not inherited from a parent style object, a nested selector, or a sibling style.
`token()` motion values and local `keyframes()` animations are classified from the properties they
animate. An unresolved animation name is left alone. Shorthand `transition` values other than `none`
are left to `expand-motion-shorthand`.

## Examples

Incorrect:

```js
css({
	transitionProperty: 'transform, opacity',
});
```

```js
css({
	transition: token('motion.button.hovered'),
	'@media (prefers-reduced-motion: reduce)': {
		transition: 'none',
	},
});
```

Correct:

```js
css({
	transitionProperty: 'transform, opacity',
	'@media (prefers-reduced-motion: reduce)': {
		transitionProperty: 'opacity',
	},
});
```

```js
css({
	transitionProperty: 'opacity',
});
```
