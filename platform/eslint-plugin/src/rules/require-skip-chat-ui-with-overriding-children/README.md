# require-skip-chat-ui-with-overriding-children

Requires Conversation Assistant consumers that pass `overridingChildren` to also pass
`skipChatUI` explicitly. Conversation Assistant retains its legacy children-based fallback for
backwards compatibility, but consumers should state their intent explicitly. For initialization-only
mounts, use `skipChatUI` alone instead of `overridingChildren={<></>}`.

This rule is opt-in. It checks `ConversationAssistant`, `AsyncConversationAssistant`,
`MemoizedConversationAssistant`, and `ConversationAssistantConfigurer`, including member expressions
such as `Rovo.ConversationAssistant`. Unrelated component names are ignored.

## Options

The rule matches JSX component names rather than resolving imports. If you alias a Conversation
Assistant component or wrap it under another name, add that name with `componentNames`. These names
extend the default list.

Names can be terminal names such as `RovoChat` or full dotted names such as `Rovo.Chat` and
`Platform.Rovo.Chat`. Dotted names match the complete member expression, so `Rovo.Chat` does not
match `Other.Chat` or `Other.Rovo.Chat`.

```json
{
	"@atlaskit/platform/require-skip-chat-ui-with-overriding-children": [
		"error",
		{ "componentNames": ["RovoChat", "Rovo.Chat"] }
	]
}
```

## Oxlint

The same rule implementation works with Oxlint's JavaScript-plugin support. Register the shared
plugin and enable the rule explicitly:

```json
{
	"jsPlugins": [
		{
			"name": "@atlaskit/platform",
			"specifier": "@atlaskit/eslint-plugin-platform"
		}
	],
	"rules": {
		"@atlaskit/platform/require-skip-chat-ui-with-overriding-children": "error"
	}
}
```

Platform already registers this plugin in its shared Oxlint configuration. Its rule activation is
separate from adding the rule, so consumers can migrate before enforcement is enabled. ESLint
consumers can continue using the same shared implementation.

## Incorrect

```tsx
<ConversationAssistant overridingChildren={<CustomUI />} />

<ConversationAssistant {...{ overridingChildren: <CustomUI /> }} />

<ConversationAssistant {...props} overridingChildren={<CustomUI />} />

<ConversationAssistant {...{ skipChatUI: true }} overridingChildren={<CustomUI />} />

<ConversationAssistant skipChatUI={false} {...props} overridingChildren={<CustomUI />} />
```

## Correct

```tsx
<ConversationAssistant overridingChildren={<CustomUI />} skipChatUI />

<ConversationAssistant overridingChildren={<LoadingFallback />} skipChatUI={false} />

<ConversationAssistant
	{...props}
	overridingChildren={<CustomUI />}
	skipChatUI={props.skipChatUI}
/>
```

The rule detects `overridingChildren` in explicit JSX attributes and statically named properties
of inline object spreads, including nested literal spreads. It does not resolve spread variables or
dynamic computed keys. It does not infer `skipChatUI` from spreads: that prop must be an explicit JSX
attribute after the last spread so a later spread cannot overwrite the chat UI decision.
