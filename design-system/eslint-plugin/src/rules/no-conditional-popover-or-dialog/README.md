Keep a design system layer mounted, and set its open prop to open and close it. Do not mount it with
a condition that also opens it.

The rule checks these layers, renamed imports too:

| Package                   | Layer            | Open prop                     |
| ------------------------- | ---------------- | ----------------------------- |
| `@atlaskit/top-layer`     | `Popover`        | `isOpen`                      |
| `@atlaskit/top-layer`     | `Dialog`         | `isOpen`                      |
| `@atlaskit/popup`         | `Popup`          | `isOpen`                      |
| `@atlaskit/dropdown-menu` | `DropdownMenu`   | `isOpen`                      |
| `@atlaskit/inline-dialog` | `InlineDialog`   | `isOpen`                      |
| `@atlaskit/select`        | `PopupSelect`    | `isOpen`                      |
| `@atlaskit/drawer`        | `Drawer`         | `isOpen`                      |
| `@atlaskit/spotlight`     | `PopoverContent` | `isVisible` (`true` if unset) |

It reports a layer that a condition mounts, when its open prop is set with no value, set to `true`,
or set to the same expression as the condition (or its negation, when the condition is false). The
condition can be `&&`, `||`, `??`, a ternary branch, an element or fragment around the layer, or an
early `return null` before it. These are not reported:

- A layer that a condition mounts, but that opens and closes with its own open prop. For example
  `{hasOpened && <Popover isOpen={isOpen} />}`.
- A ternary whose other branch renders something, such as a feature gate that picks between two
  versions: `fg('gate') ? <Dialog isOpen /> : <Legacy />`. It is reported only when the open prop is
  the same expression as the test.
- A layer whose open prop is not set and that is closed by default, or that gets its props from a
  spread.

A layer that is mounted only while it is open closes when it unmounts. So it cannot play its exit
animation, and its content does not stay on screen while it closes. A top-layer `Popover` or
`Dialog` also does not call `onExitFinish`. The layer still returns focus to its opener and leaves
the next Escape to the layer below it.

Layers that are made to be mounted only while they are open are not checked:
`@atlaskit/modal-dialog` inside `ModalTransition`, `@atlaskit/onboarding` inside
`SpotlightTransition`, and `@atlaskit/flag` inside `FlagGroup`. A layer inside a render prop or a
`.map()` callback is not checked, and nor is a component that always renders an open layer while its
parent mounts it with a condition.

## Examples

Incorrect:

```jsx
{
	isOpen && (
		<Popover isOpen onClose={close}>
			<Content />
		</Popover>
	);
}
```

```jsx
{
	isOpen ? (
		<Dialog isOpen onClose={close} label="Settings">
			<Content />
		</Dialog>
	) : null;
}
```

Correct:

```jsx
<Popover isOpen={isOpen} onClose={close}>
	<Content />
</Popover>
```

```jsx
<Dialog isOpen={isOpen} onClose={close} label="Settings">
	<Content />
</Dialog>
```
