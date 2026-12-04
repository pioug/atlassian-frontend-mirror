/**
 * Catalog-side guarantee that Agentic Jira v0.9 schemas preserve every
 * declared prop on parse. End-to-end proof lives in
 * `a2ui-renderer-next/src/agentic-jira-v0_9/__tests__/`.
 */

import {
	ChoicePickerSchema,
	GetDataFunctionArgsSchema,
	ItemsMatchFunctionArgsSchema,
	MultipleChoiceQuestionsSchema,
	RepositoryLabelSchema,
	RepositoryPickerSchema,
	ToolApprovalSchema,
} from '../schemas';

describe('Agentic Jira v0.9 catalog schemas', () => {
	it('MultipleChoiceQuestions schema preserves questions/value/flags after parse', () => {
		const input = {
			questions: [
				{
					id: 'q1',
					question: 'Pick one',
					description: 'Why we ask',
					options: [
						{ id: 'a', label: 'Option A', description: 'First' },
						{ id: 'b', label: 'Option B' },
					],
				},
			],
			value: { path: '/planning/answers' },
			allowOther: false,
			allowSkip: true,
			disabled: false,
			submitLabel: 'Continue planning',
			onAnswer: { event: { name: 'answered' } },
			onSubmit: {
				event: { name: 'submitted', context: { answers: { path: '/planning/answers' } } },
			},
		};

		const parsed = MultipleChoiceQuestionsSchema.parse(input);

		expect(parsed.questions).toHaveLength(1);
		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		expect(parsed.questions[0].options[0].description).toBe('First');
		expect(parsed.value).toEqual({ path: '/planning/answers' });
		expect(parsed.allowOther).toBe(false);
		expect(parsed.allowSkip).toBe(true);
		expect(parsed.submitLabel).toBe('Continue planning');
	});

	it('MultipleChoiceQuestions schema rejects a literal (non-binding) value', () => {
		expect(() =>
			MultipleChoiceQuestionsSchema.parse({
				questions: [],
				value: 'not-a-binding',
			}),
		).toThrow();
	});

	it('RepositoryPicker schema preserves grouped repositories and bindings after parse', () => {
		const input = {
			repositories: [
				{
					name: 'org/repo',
					url: 'https://bitbucket.org/org/repo',
					group: 'suggested' as const,
					confidenceScore: 0.9,
					explanation: 'Linked from the work item',
				},
				{ name: 'org/other', url: 'https://bitbucket.org/org/other' },
			],
			value: { path: '/repo/selection' },
			label: 'Repository',
			allowCustomUrl: true,
			submitLabel: 'Start session',
			onChange: { event: { name: 'repo_selected' } },
			onSubmit: { event: { name: 'repo_confirmed' } },
		};

		const parsed = RepositoryPickerSchema.parse(input);

		expect(parsed.repositories[0].group).toBe('suggested');
		expect(parsed.repositories[0].confidenceScore).toBe(0.9);
		expect(parsed.repositories[1].group).toBeUndefined();
		expect(parsed.value).toEqual({ path: '/repo/selection' });
		expect(parsed.allowCustomUrl).toBe(true);
	});

	it('RepositoryPicker schema rejects an unknown group bucket', () => {
		expect(() =>
			RepositoryPickerSchema.parse({
				repositories: [{ name: 'x', url: 'https://x', group: 'recent' }],
				value: { path: '/repo/selection' },
			}),
		).toThrow();
	});

	describe('RepositoryPicker remote data props', () => {
		const getDataCall = (source: string, args: Record<string, unknown> = {}) => ({
			call: 'getData',
			returnType: 'any',
			args: { source, ...args },
		});

		it.each([
			['a literal array', [{ name: 'org/a', url: 'https://bitbucket.org/org/a' }]],
			['a path binding', { path: '/repos' }],
			['a getData call', getDataCall('bitbucket.repositories', { query: { path: '/q' } })],
		])('accepts `repositories` as %s', (_label, repositories) => {
			const parsed = RepositoryPickerSchema.parse({
				repositories,
				value: { path: '/selected' },
			});
			expect(parsed.repositories).toEqual(repositories);
		});

		it('keeps `supportedHosts`', () => {
			const parsed = RepositoryPickerSchema.parse({
				repositories: [],
				value: { path: '/selected' },
				supportedHosts: ['github.com', 'bitbucket.org'],
			});
			expect(parsed.supportedHosts).toEqual(['github.com', 'bitbucket.org']);
		});

		it('keeps the `hasDeniedSelection` path binding', () => {
			const parsed = RepositoryPickerSchema.parse({
				repositories: [],
				value: { path: '/selected' },
				hasDeniedSelection: { path: '/ui/hasDeniedSelection' },
			});
			expect(parsed.hasDeniedSelection).toEqual({ path: '/ui/hasDeniedSelection' });
		});

		it('accepts `searchText` as a path binding', () => {
			const parsed = RepositoryPickerSchema.parse({
				repositories: [],
				value: { path: '/selected' },
				searchText: { path: '/repoQuery' },
			});
			expect(parsed.searchText).toEqual({ path: '/repoQuery' });
		});

		it('still parses an old surface with only a literal array and no access', () => {
			const parsed = RepositoryPickerSchema.parse({
				repositories: [{ name: 'org/a', url: 'https://bitbucket.org/org/a', group: 'suggested' }],
				value: { path: '/selected' },
				submitLabel: 'Use',
			});
			expect(parsed.searchText).toBeUndefined();
			expect(parsed.repositories[0].group).toBe('suggested');
		});
	});

	it.each([
		['a path binding', { path: '/completed/repositories/0' }],
		['a literal record', { url: 'https://github.com/octo/app', name: 'octo/app' }],
	])('RepositoryLabel schema accepts `repository` as %s', (_label, repository) => {
		expect(RepositoryLabelSchema.parse({ repository }).repository).toEqual(repository);
	});

	it('RepositoryLabel schema accepts `repositories` with `maxVisible`', () => {
		const parsed = RepositoryLabelSchema.parse({
			repositories: { path: '/completed/repositories' },
			maxVisible: 4,
		});
		expect(parsed.repositories).toEqual({ path: '/completed/repositories' });
		expect(parsed.maxVisible).toBe(4);
		expect(
			RepositoryLabelSchema.parse({ repositories: [{ url: 'https://github.com/octo/app' }] })
				.repositories,
		).toEqual([{ url: 'https://github.com/octo/app' }]);
		expect(RepositoryLabelSchema.safeParse({ repositories: [], maxVisible: 0 }).success).toBe(
			false,
		);
	});

	it('getData args schema keeps source, default and extra params', () => {
		const args = {
			source: 'bitbucket.repositories',
			default: { items: [], hasMore: false },
			query: 'conv',
			limit: 20,
		};
		expect(GetDataFunctionArgsSchema.parse(args)).toEqual(args);
	});

	it('getData args schema keeps a param that resolved to undefined', () => {
		expect(
			Object.keys(GetDataFunctionArgsSchema.parse({ source: 's', repoUrls: undefined })),
		).toEqual(['source', 'repoUrls']);
	});

	it('itemsMatch args schema keeps value and field and coerces the pattern', () => {
		const value = [{ url: 'https://github.com/acme/repo' }];
		expect(
			ItemsMatchFunctionArgsSchema.parse({ value, pattern: '^https://', field: 'url' }),
		).toEqual({ value, pattern: '^https://', field: 'url' });
		expect(ItemsMatchFunctionArgsSchema.parse({ value: 'main', pattern: 1 })).toEqual({
			value: 'main',
			pattern: '1',
		});
		expect(() => ItemsMatchFunctionArgsSchema.parse({ value })).toThrow();
	});

	it('getData args schema rejects a missing source', () => {
		expect(() => GetDataFunctionArgsSchema.parse({ default: null })).toThrow();
	});

	it('ToolApproval schema preserves tools/labels/actions after parse', () => {
		const input = {
			tools: [
				{ id: 't1', name: 'create_pull_request', description: 'Opens a PR' },
				{ id: 't2', name: 'post_comment' },
			],
			value: { path: '/approval/decisions' },
			title: 'Agent wants to use this tool',
			allowLabel: 'Approve',
			rejectLabel: 'Deny',
			onDecide: { event: { name: 'decided' } },
			onSubmit: { event: { name: 'submitted' } },
		};

		const parsed = ToolApprovalSchema.parse(input);

		expect(parsed.tools).toHaveLength(2);
		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		expect(parsed.tools[0].description).toBe('Opens a PR');
		expect(parsed.value).toEqual({ path: '/approval/decisions' });
		expect(parsed.allowLabel).toBe('Approve');
	});

	it('ToolApproval schema requires the value binding', () => {
		expect(() =>
			ToolApprovalSchema.parse({
				tools: [{ id: 't1', name: 'x' }],
			}),
		).toThrow();
	});
	describe('ChoicePicker schema', () => {
		const getDataCall = {
			call: 'getData',
			returnType: 'any',
			args: { source: 'models.list', default: { items: [] } },
		};

		it.each([
			['a literal array', [{ value: 'opus', label: 'Opus', description: 'Most capable' }]],
			['a path binding', { path: '/models' }],
			['a getData call', getDataCall],
		])('accepts `options` as %s', (_label, options) => {
			const parsed = ChoicePickerSchema.parse({ options, value: { path: '/model' } });
			expect(parsed.options).toEqual(options);
		});

		it('preserves variant, displayStyle and checks', () => {
			const checks = [{ condition: { path: '/ok' }, message: 'Pick one' }];
			const parsed = ChoicePickerSchema.parse({
				options: { path: '/models' },
				value: { path: '/model' },
				label: 'Model',
				variant: 'multipleSelection',
				displayStyle: 'radio',
				checks,
			});
			expect(parsed.variant).toBe('multipleSelection');
			expect(parsed.displayStyle).toBe('radio');
			expect(parsed.checks).toEqual(checks);
		});

		it('preserves errorMessage as a literal or a path binding', () => {
			expect(
				ChoicePickerSchema.parse({
					options: [],
					value: { path: '/m' },
					errorMessage: { path: '/errors/model' },
				}).errorMessage,
			).toEqual({ path: '/errors/model' });
			expect(
				ChoicePickerSchema.parse({ options: [], value: { path: '/m' }, errorMessage: 'Pick one' })
					.errorMessage,
			).toBe('Pick one');
		});

		it.each(['dropdown', 'radio', 'checkbox', 'chips'])('accepts displayStyle %s', (style) => {
			expect(() =>
				ChoicePickerSchema.parse({ options: [], value: { path: '/m' }, displayStyle: style }),
			).not.toThrow();
		});

		it('rejects an unknown displayStyle and an option without a value', () => {
			expect(() =>
				ChoicePickerSchema.parse({ options: [], value: { path: '/m' }, displayStyle: 'slider' }),
			).toThrow();
			expect(() =>
				ChoicePickerSchema.parse({ options: [{ label: 'x' }], value: { path: '/m' } }),
			).toThrow();
		});
	});

	describe('RepositoryPicker selection props', () => {
		it('preserves multiple, checks with a getData condition, and option source', () => {
			const checks = [
				{ condition: { path: '/hostOk' }, message: 'Unsupported host' },
				{
					condition: {
						call: 'getData',
						returnType: 'any',
						args: { source: 'devai.repositories.permission', repoUrl: { path: '/selected/url' } },
					},
					message: "Couldn't check access",
				},
			];
			const parsed = RepositoryPickerSchema.parse({
				repositories: [{ name: 'org/a', url: 'https://bitbucket.org/org/a', source: 'suggested' }],
				value: { path: '/selected' },
				multiple: true,
				checks,
			});
			expect(parsed.multiple).toBe(true);
			expect(parsed.checks).toEqual(checks);
			expect(parsed.repositories[0].source).toBe('suggested');
		});

		it('keeps a server suggestion source and a custom URL check', () => {
			const customUrlCheck = {
				call: 'getData',
				args: {
					source: 'devai.repositories.permission',
					repoUrls: { path: '/ui/customUrlCandidate' },
				},
			};
			const parsed = RepositoryPickerSchema.parse({
				repositories: [{ name: 'x', url: 'https://x', source: 'RECENTLY_USED' }],
				value: { path: '/selected' },
				customUrlCheck,
			});
			expect(parsed.repositories[0].source).toBe('RECENTLY_USED');
			expect(parsed.customUrlCheck).toEqual(customUrlCheck);
		});

		it('rejects a check without a message', () => {
			expect(() =>
				RepositoryPickerSchema.parse({
					repositories: [],
					value: { path: '/selected' },
					checks: [{ condition: true }],
				}),
			).toThrow();
		});

		it('preserves avatar, provider, helper, errorMessage and menuOpened props', () => {
			const parsed = RepositoryPickerSchema.parse({
				repositories: [
					{
						name: 'octo/app',
						url: 'https://github.com/octo/app',
						avatarUrl: 'https://avatars.example/octo.png',
						provider: 'github',
					},
				],
				value: { path: '/selected' },
				helperText: 'Suggested based on teamwork graph.',
				helperLink: { label: 'Learn more', url: 'https://support.atlassian.com/x' },
				errorMessage: { path: '/errors/repository' },
				menuOpened: { path: '/ui/repoMenuOpened' },
			});
			expect(parsed.repositories[0]).toEqual(
				expect.objectContaining({
					avatarUrl: 'https://avatars.example/octo.png',
					provider: 'github',
				}),
			);
			expect(parsed.helperText).toBe('Suggested based on teamwork graph.');
			expect(parsed.helperLink).toEqual({
				label: 'Learn more',
				url: 'https://support.atlassian.com/x',
			});
			expect(parsed.errorMessage).toEqual({ path: '/errors/repository' });
			expect(parsed.menuOpened).toEqual({ path: '/ui/repoMenuOpened' });
		});

		it('rejects an unknown provider, a helperLink without a url and a literal menuOpened', () => {
			expect(() =>
				RepositoryPickerSchema.parse({
					repositories: [{ name: 'x', url: 'https://x', provider: 'svn' }],
					value: { path: '/selected' },
				}),
			).toThrow();
			expect(() =>
				RepositoryPickerSchema.parse({
					repositories: [],
					value: { path: '/selected' },
					helperLink: { label: 'Learn more' },
				}),
			).toThrow();
			expect(() =>
				RepositoryPickerSchema.parse({
					repositories: [],
					value: { path: '/selected' },
					menuOpened: true,
				}),
			).toThrow();
		});

		it('drops the removed `access` prop', () => {
			const parsed = RepositoryPickerSchema.parse({
				repositories: [],
				value: { path: '/selected' },
				access: { path: '/access' },
			});
			expect(parsed).not.toHaveProperty('access');
		});
	});
});
