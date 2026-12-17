import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { resetAllExperiments } from '@atlassian/experiment-test-utils/reset-all-experiments';

import { createSurfaceContext } from '../../../../createSurfaceContext';
import type { ContextToken, RegisterComponent } from '../../../../types';
import type { ChildrenMap } from '../../../../ui/surface-renderer/types';
import {
	buildChildrenMap,
	findSurface,
	willComponentRender,
} from '../../../../ui/surface-renderer/utils';

beforeEach(() => {
	mockExpDisabled('platform_editor_slash_command');
});

afterEach(() => {
	resetAllExperiments();
});

describe('findSurface', () => {
	it('should find a root component matching key and type', () => {
		const root: RegisterComponent = { key: 'toolbar', type: 'toolbar' };
		const child: RegisterComponent = {
			key: 'section',
			type: 'section',
			parents: [{ key: 'toolbar', type: 'toolbar', rank: 1 }],
		};

		const result = findSurface([root, child], { key: 'toolbar', type: 'toolbar' });
		expect(result).toBe(root);
	});

	it('should return undefined when no match is found', () => {
		const root: RegisterComponent = { key: 'toolbar', type: 'toolbar' };
		const result = findSurface([root], { key: 'missing', type: 'toolbar' });
		expect(result).toBeUndefined();
	});

	it('should not match a component that has parents', () => {
		const nonRoot = {
			key: 'toolbar',
			type: 'toolbar',
			parents: [{ key: 'wrapper', type: 'wrapper', rank: 1 }],
		} as unknown as RegisterComponent;

		const result = findSurface([nonRoot], { key: 'toolbar', type: 'toolbar' });
		expect(result).toBeUndefined();
	});

	it('should treat empty parents array as a root', () => {
		const root = { key: 'toolbar', type: 'toolbar', parents: [] } as unknown as RegisterComponent;
		const result = findSurface([root], { key: 'toolbar', type: 'toolbar' });
		expect(result).toBe(root);
	});

	it('should match by both key and type', () => {
		const menu: RegisterComponent = { key: 'primary', type: 'menu' };
		const toolbar: RegisterComponent = { key: 'primary', type: 'toolbar' };

		expect(findSurface([menu, toolbar], { key: 'primary', type: 'menu' })).toBe(menu);
		expect(findSurface([menu, toolbar], { key: 'primary', type: 'toolbar' })).toBe(toolbar);
	});
});

describe('buildChildrenMap', () => {
	it('should use full parent identity when the slash command experiment is enabled', () => {
		resetAllExperiments();
		mockExpEnabled('platform_editor_slash_command');
		const components: RegisterComponent[] = [
			{
				key: 'section',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 1 }],
			},
		];

		const map = buildChildrenMap(components);

		expect(map.get('toolbar:root')).toEqual(components);
		expect(map.has('root')).toBe(false);
	});

	it('should group children by full parent identity', () => {
		const components: RegisterComponent[] = [
			{ key: 'root', type: 'toolbar' },
			{
				key: 'section-1',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 1 }],
			},
			{
				key: 'section-2',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 2 }],
			},
		];

		const map = buildChildrenMap(components);

		expect(map.get('toolbar:root')).toHaveLength(2);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(map.get('toolbar:root')![0].key).toBe('section-1');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(map.get('toolbar:root')![1].key).toBe('section-2');
	});

	it('should sort children by rank within each parent', () => {
		const components: RegisterComponent[] = [
			{
				key: 'c',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 300 }],
			},
			{
				key: 'a',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 100 }],
			},
			{
				key: 'b',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 200 }],
			},
		];

		const map = buildChildrenMap(components);
		const children = map.get('toolbar:root')!;

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(children[0].key).toBe('a');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(children[1].key).toBe('b');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(children[2].key).toBe('c');
	});

	it('should handle components with multiple parents', () => {
		const components: RegisterComponent[] = [
			{
				key: 'shared',
				type: 'button',
				parents: [
					{ key: 'group-a', type: 'group', rank: 1 },
					{ key: 'group-b', type: 'group', rank: 1 },
				],
			},
		];

		const map = buildChildrenMap(components);

		expect(map.get('group:group-a')).toHaveLength(1);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(map.get('group:group-a')![0].key).toBe('shared');
		expect(map.get('group:group-b')).toHaveLength(1);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(map.get('group:group-b')![0].key).toBe('shared');
	});

	it('should not include root components (no parents) in the map', () => {
		const components: RegisterComponent[] = [
			{ key: 'root', type: 'toolbar' },
			{
				key: 'child',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 1 }],
			},
		];

		const map = buildChildrenMap(components);

		expect(map.has('toolbar:root')).toBe(true);
		for (const [, children] of map) {
			expect(children.every((c) => c.key !== 'root')).toBe(true);
		}
	});

	it('should return empty map for empty input', () => {
		const map = buildChildrenMap([]);
		expect(map.size).toBe(0);
	});

	it('should default rank to 0 when not found', () => {
		const components: RegisterComponent[] = [
			{
				key: 'b',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 10 }],
			},
			{
				key: 'a',
				type: 'section',
				parents: [{ key: 'root', type: 'toolbar', rank: 0 }],
			},
		];

		const map = buildChildrenMap(components);
		const children = map.get('toolbar:root')!;

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(children[0].key).toBe('a');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(children[1].key).toBe('b');
	});
});

describe('willComponentRender', () => {
	it('should return true for a visible leaf component', () => {
		const component: RegisterComponent = {
			key: 'button',
			type: 'button',
			parents: [{ key: '_', type: 'group', rank: 0 }],
		};
		const childrenMap: ChildrenMap = new Map();

		expect(willComponentRender(component, childrenMap)).toBe(true);
	});

	it('should return false when isHidden returns true', () => {
		const component: RegisterComponent = {
			key: 'button',
			type: 'button',
			parents: [{ key: '_', type: 'group', rank: 0 }],
			isHidden: () => true,
		};
		const childrenMap: ChildrenMap = new Map();

		expect(willComponentRender(component, childrenMap)).toBe(false);
	});

	it('should return true when isHidden returns false', () => {
		const component: RegisterComponent = {
			key: 'button',
			type: 'button',
			parents: [{ key: '_', type: 'group', rank: 0 }],
			isHidden: () => false,
		};
		const childrenMap: ChildrenMap = new Map();

		expect(willComponentRender(component, childrenMap)).toBe(true);
	});

	it('should return true for a container with at least one visible child', () => {
		const section: RegisterComponent = {
			key: 'section',
			type: 'menu-section',
			parents: [{ key: '_', type: 'menu', rank: 0 }],
		};
		const visibleItem: RegisterComponent = {
			key: 'item-1',
			type: 'menu-item',
			parents: [{ key: 'section', type: 'menu-section', rank: 1 }],
		};
		const hiddenItem: RegisterComponent = {
			key: 'item-2',
			type: 'menu-item',
			parents: [{ key: 'section', type: 'menu-section', rank: 2 }],
			isHidden: () => true,
		};

		const childrenMap: ChildrenMap = new Map([['menu-section:section', [visibleItem, hiddenItem]]]);

		expect(willComponentRender(section, childrenMap)).toBe(true);
	});

	it('should return false for a container where all children are hidden', () => {
		const section: RegisterComponent = {
			key: 'section',
			type: 'menu-section',
			parents: [{ key: '_', type: 'menu', rank: 0 }],
		};
		const hidden1: RegisterComponent = {
			key: 'item-1',
			type: 'menu-item',
			parents: [{ key: 'section', type: 'menu-section', rank: 1 }],
			isHidden: () => true,
		};
		const hidden2: RegisterComponent = {
			key: 'item-2',
			type: 'menu-item',
			parents: [{ key: 'section', type: 'menu-section', rank: 2 }],
			isHidden: () => true,
		};

		const childrenMap: ChildrenMap = new Map([['menu-section:section', [hidden1, hidden2]]]);

		expect(willComponentRender(section, childrenMap)).toBe(false);
	});

	it('should recurse through nested containers', () => {
		const topSection: RegisterComponent = {
			key: 'top',
			type: 'menu-section',
			parents: [{ key: '_', type: 'menu', rank: 0 }],
		};
		const nestedMenu: RegisterComponent = {
			key: 'nested',
			type: 'nested-menu',
			parents: [{ key: 'top', type: 'menu-section', rank: 1 }],
		};
		const innerSection: RegisterComponent = {
			key: 'inner',
			type: 'menu-section',
			parents: [{ key: 'nested', type: 'nested-menu', rank: 1 }],
		};
		const visibleItem: RegisterComponent = {
			key: 'item',
			type: 'menu-item',
			parents: [{ key: 'inner', type: 'menu-section', rank: 1 }],
		};

		const childrenMap: ChildrenMap = new Map([
			['menu-section:top', [nestedMenu]],
			['nested-menu:nested', [innerSection]],
			['menu-section:inner', [visibleItem]],
		]);

		expect(willComponentRender(topSection, childrenMap)).toBe(true);
	});

	it('should return false when deeply nested leaf is hidden', () => {
		const topSection: RegisterComponent = {
			key: 'top',
			type: 'menu-section',
			parents: [{ key: '_', type: 'menu', rank: 0 }],
		};
		const nestedMenu: RegisterComponent = {
			key: 'nested',
			type: 'nested-menu',
			parents: [{ key: 'top', type: 'menu-section', rank: 1 }],
		};
		const innerSection: RegisterComponent = {
			key: 'inner',
			type: 'menu-section',
			parents: [{ key: 'nested', type: 'nested-menu', rank: 1 }],
		};
		const hiddenItem: RegisterComponent = {
			key: 'item',
			type: 'menu-item',
			parents: [{ key: 'inner', type: 'menu-section', rank: 1 }],
			isHidden: () => true,
		};

		const childrenMap: ChildrenMap = new Map([
			['menu-section:top', [nestedMenu]],
			['nested-menu:nested', [innerSection]],
			['menu-section:inner', [hiddenItem]],
		]);

		expect(willComponentRender(topSection, childrenMap)).toBe(false);
	});

	it('passes immutable surface context through recursive visibility checks', () => {
		const token = Symbol('visible') as ContextToken<boolean>;
		const surfaceContext = createSurfaceContext(token, true);
		const childIsHidden = jest.fn((ctx) => ctx?.surfaceContext?.get(token) !== true);
		const section: RegisterComponent = {
			key: 'section',
			type: 'section',
			parents: [{ key: 'toolbar', type: 'toolbar', rank: 1 }],
		};
		const item: RegisterComponent = {
			key: 'item',
			type: 'group',
			isHidden: childIsHidden,
			parents: [{ key: 'section', type: 'section', rank: 1 }],
		};
		const childrenMap = buildChildrenMap([section, item]);

		expect(willComponentRender(section, childrenMap, surfaceContext)).toBe(true);
		expect(childIsHidden).toHaveBeenCalledWith({ surfaceContext });
		expect(surfaceContext.get(token)).toBe(true);
	});

	it('supports legacy zero-argument visibility callbacks', () => {
		const isHidden = jest.fn(() => false);
		const component: RegisterComponent = {
			key: 'item',
			type: 'button',
			isHidden,
			parents: [{ key: 'group', type: 'group', rank: 1 }],
		};

		expect(willComponentRender(component, new Map())).toBe(true);
		expect(isHidden).toHaveBeenCalledWith();
	});

	it('should return false when container itself has isHidden true even if children are visible', () => {
		const section: RegisterComponent = {
			key: 'section',
			type: 'menu-section',
			parents: [{ key: '_', type: 'menu', rank: 0 }],
			isHidden: () => true,
		};
		const visibleItem: RegisterComponent = {
			key: 'item',
			type: 'menu-item',
			parents: [{ key: 'section', type: 'menu-section', rank: 1 }],
		};

		const childrenMap: ChildrenMap = new Map([['menu-section:section', [visibleItem]]]);

		expect(willComponentRender(section, childrenMap)).toBe(false);
	});

	describe('containers with no registered children', () => {
		const emptyContainer = (type: 'group' | 'menu' | 'nested-menu' | 'menu-section') =>
			({
				key: 'empty',
				type,
				parents: [{ key: '_', type: 'section', rank: 0 }],
			}) as RegisterComponent;

		it.each(['group', 'menu', 'nested-menu', 'menu-section'] as const)(
			'renders an empty %s when the registry migration experiment is disabled',
			(type) => {
				mockExpDisabled('platform_editor_ui_control_registry_migration');

				expect(willComponentRender(emptyContainer(type), new Map())).toBe(true);
			},
		);

		it.each(['group', 'menu', 'nested-menu', 'menu-section'] as const)(
			'hides an empty %s when the registry migration experiment is enabled',
			(type) => {
				mockExpEnabled('platform_editor_ui_control_registry_migration');

				expect(willComponentRender(emptyContainer(type), new Map())).toBe(false);
			},
		);

		it('still renders an empty surface root, section and leaf when the experiment is enabled', () => {
			mockExpEnabled('platform_editor_ui_control_registry_migration');
			const parents = [{ key: '_', type: 'toolbar' as const, rank: 0 }];

			expect(willComponentRender({ key: 'root', type: 'menu' }, new Map())).toBe(true);
			expect(willComponentRender({ key: 'section', type: 'section', parents }, new Map())).toBe(
				true,
			);
			expect(
				willComponentRender(
					{
						key: 'item',
						type: 'menu-item',
						parents: [{ key: '_', type: 'menu-section', rank: 0 }],
					},
					new Map(),
				),
			).toBe(true);
		});
	});
});

describe('SurfaceContext', () => {
	it('returns undefined for any token other than its immutable value token', () => {
		const storedToken = Symbol('stored') as ContextToken<string>;
		const missingToken = Symbol('missing') as ContextToken<string>;
		const context = createSurfaceContext(storedToken, 'stored value');

		expect(context.get(storedToken)).toBe('stored value');
		expect(context.get(missingToken)).toBeUndefined();
	});
});
