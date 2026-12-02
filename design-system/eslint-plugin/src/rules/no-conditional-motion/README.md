Do not mount `Motion` as the direct operand of `&&` or as a direct ternary branch. Keep it mounted
and set `action` to `enter` or `exit`.

The condition's name is irrelevant. The other ternary branch may be any node. A `Motion` nested
inside the conditional tree is not selected, and `if (!isVisible) return null` before a later
`return <Motion>` is not selected. A renamed import is not selected.

## Examples

Incorrect:

```jsx
{
	isVisible && <Motion />;
}
```

```jsx
{
	isVisible ? <Motion /> : <div />;
}
```

Correct:

```jsx
<Motion action={isVisible ? 'enter' : 'exit'} />
```

```jsx
{
	isVisible && (
		<div>
			<Motion />
		</div>
	);
}
```
