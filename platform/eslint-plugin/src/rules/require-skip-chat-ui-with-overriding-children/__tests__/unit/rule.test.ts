import { tester } from '../../../../__tests__/utils/_tester';
import rule from '../../index';

tester.run('require-skip-chat-ui-with-overriding-children', rule, {
	valid: [
		...['true', 'false', 'undefined'].map((value) => ({
			name: `allows skipChatUI=${value} after an inline override spread`,
			code: `<ConversationAssistant {...{ overridingChildren: <CustomUI /> }} skipChatUI={${value}} />`,
		})),
		{
			name: 'allows an explicit decision after a nested literal spread',
			code: '<ConversationAssistant {...{ ...{ overridingChildren: <CustomUI /> } }} skipChatUI />',
		},
		{
			name: 'ignores an unrelated component with an inline override spread',
			code: '<OtherComponent {...{ overridingChildren: <CustomUI /> }} />',
		},
		{
			name: 'does not assume unknown spread variables contain overriding children',
			code: '<ConversationAssistant {...props} />',
		},
		{
			name: 'does not infer a dynamic computed spread key',
			code: '<ConversationAssistant {...{ [propName]: <CustomUI /> }} />',
		},
		{
			name: 'ignores overriding children inside an unrelated property value',
			code: '<ConversationAssistant {...{ config: { overridingChildren: <CustomUI /> } }} />',
		},
		...['true', 'false', 'undefined'].map((value) => ({
			name: `allows skipChatUI=${value} after the last of multiple spreads`,
			code: `<ConversationAssistant {...defaults} {...props} skipChatUI={${value}} overridingChildren={<CustomUI />} />`,
		})),
		{
			name: 'allows forwarded props when skipChatUI is also passed explicitly',
			code: '<ConversationAssistant {...props} overridingChildren={<CustomUI />} skipChatUI={props.skipChatUI} />',
		},
		{
			name: 'allows configured dotted names with an explicit chat UI decision',
			code: '<Rovo.Chat overridingChildren={<CustomUI />} skipChatUI={false} />',
			options: [{ componentNames: ['Rovo.Chat'] }],
		},
		{
			name: 'ignores a different namespace with the same terminal name',
			code: '<Other.Chat overridingChildren={<CustomUI />} />',
			options: [{ componentNames: ['Rovo.Chat'] }],
		},
		{
			name: 'does not match a dotted name against only a suffix',
			code: '<Other.Rovo.Chat overridingChildren={<CustomUI />} />',
			options: [{ componentNames: ['Rovo.Chat'] }],
		},
		{
			name: 'ignores unrelated components with an overridingChildren prop',
			code: '<OtherComponent overridingChildren={<CustomUI />} />',
		},
		{
			name: 'ignores unrelated member components',
			code: '<Other.Component overridingChildren={<CustomUI />} />',
		},
		{
			name: 'allows configured aliases with an explicit chat UI decision',
			code: '<RovoChat overridingChildren={<CustomUI />} skipChatUI />',
			options: [{ componentNames: ['RovoChat'] }],
		},
		{
			name: 'allows overriding children when the chat UI is explicitly skipped',
			code: '<ConversationAssistant overridingChildren={<CustomUI />} skipChatUI />',
		},
		{
			name: 'allows overriding children when the default chat UI is explicitly retained',
			code: '<ConversationAssistant skipChatUI={false} overridingChildren={<CustomUI />} />',
		},
		{
			name: 'allows conversation assistant without overriding children',
			code: '<ConversationAssistant />',
		},
	],
	invalid: [
		...['"overridingChildren"', "['overridingChildren']"].map((key) => ({
			name: `checks the literal spread key ${key}`,
			code: `<ConversationAssistant {...{ ${key}: <CustomUI /> }} />`,
			errors: [{ messageId: 'missingSkipChatUI' }],
		})),
		{
			name: 'checks a shorthand override property in a literal spread',
			code: '<ConversationAssistant {...{ overridingChildren }} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'checks overriding children in a nested literal spread',
			code: '<ConversationAssistant {...{ ...{ overridingChildren: <CustomUI /> } }} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'requires the explicit attribute after an inline override spread',
			code: '<ConversationAssistant skipChatUI {...{ overridingChildren: <CustomUI /> }} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'does not accept skipChatUI inside the override spread',
			code: '<ConversationAssistant {...{ overridingChildren: <CustomUI />, skipChatUI: true }} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'reports a mount only once when direct and spread overrides are both present',
			code: '<ConversationAssistant overridingChildren={<CustomUI />} {...{ overridingChildren: <CustomUI /> }} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects overriding children supplied by an inline object spread',
			code: '<ConversationAssistant {...{ overridingChildren: <CustomUI /> }} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects skipChatUI before a spread that can overwrite it',
			code: '<ConversationAssistant skipChatUI={false} {...props} overridingChildren={<CustomUI />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects skipChatUI between multiple spreads',
			code: '<ConversationAssistant {...defaults} skipChatUI {...props} overridingChildren={<CustomUI />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects skipChatUI before an inline object spread that overwrites it',
			code: '<ConversationAssistant skipChatUI {...{ skipChatUI: false }} overridingChildren={<CustomUI />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'requires an explicit skipChatUI attribute alongside forwarded props',
			code: '<ConversationAssistant {...props} overridingChildren={<CustomUI />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'does not infer skipChatUI from inline object spreads',
			code: '<ConversationAssistant {...{ skipChatUI: true }} overridingChildren={<CustomUI />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		...['Rovo.Chat', 'Platform.Rovo.Chat'].map((componentName) => ({
			name: `checks the configured dotted name ${componentName}`,
			code: `<${componentName} overridingChildren={<CustomUI />} />`,
			options: [{ componentNames: [componentName] }],
			errors: [{ messageId: 'missingSkipChatUI' }],
		})),
		{
			name: 'keeps matching configured terminal names in member expressions',
			code: '<Rovo.Chat overridingChildren={<CustomUI />} />',
			options: [{ componentNames: ['Chat'] }],
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		...[
			'AsyncConversationAssistant',
			'MemoizedConversationAssistant',
			'ConversationAssistantConfigurer',
			'Rovo.ConversationAssistant',
		].map((componentName) => ({
			name: `requires an explicit chat UI decision for ${componentName}`,
			code: `<${componentName} overridingChildren={<CustomUI />} />`,
			errors: [{ messageId: 'missingSkipChatUI' }],
		})),
		{
			name: 'checks configured component aliases',
			code: '<RovoChat overridingChildren={<CustomUI />} />',
			options: [{ componentNames: ['RovoChat'] }],
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'keeps checking standard names when aliases are configured',
			code: '<ConversationAssistant overridingChildren={<CustomUI />} />',
			options: [{ componentNames: ['RovoChat'] }],
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects an empty fragment used to implicitly skip the chat UI',
			code: '<ConversationAssistant overridingChildren={<></>} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects an empty named fragment used to implicitly skip the chat UI',
			code: '<ConversationAssistant overridingChildren={<React.Fragment />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects overriding children without an explicit chat UI decision',
			code: '<ConversationAssistant overridingChildren={<CustomUI />} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
		{
			name: 'rejects null overriding children without an explicit chat UI decision',
			code: '<ConversationAssistant overridingChildren={null} />',
			errors: [{ messageId: 'missingSkipChatUI' }],
		},
	],
});
