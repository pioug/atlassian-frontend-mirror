import React from 'react';

import { act } from '@atlassian/testing-library/act';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { waitFor } from '@atlassian/testing-library/wait-for';

const addImporter = jest.fn();
const failingImporter = jest.fn();
const suspendedImporter = jest.fn();
const pendingImporter = jest.fn();
// Only used by the stale-resolution test, so its lazy component can't already be cached.
const staleImporter = jest.fn();
const labImporter = jest.fn();

jest.mock('@atlaskit/icon/core-icon-loaders', () => ({
	getIconLoader: (name: string) =>
		({
			add: () => addImporter(),
			cross: () => failingImporter(),
			field: () => suspendedImporter(),
			settings: () => pendingImporter(),
			priority: () => staleImporter(),
		})[name] ?? null,
}));
jest.mock('@atlaskit/icon-lab/core-icon-loaders', () => ({
	getIconLoader: (name: string) => ({ 'ai-bot': () => labImporter() })[name] ?? null,
}));
jest.mock('../../src/utils/generated-core-loadable-icons', () => {
	const React = jest.requireActual<typeof import('react')>('react');
	const createLazyIcon = (importer: () => Promise<React.ComponentType<NewCoreIconProps>>) =>
		React.lazy(async () => ({ default: await importer() }));
	const coreIcons: Record<string, React.ComponentType<NewCoreIconProps>> = {
		add: createLazyIcon(() => addImporter()),
		cross: createLazyIcon(() => failingImporter()),
		field: createLazyIcon(() => suspendedImporter()),
		// Never resolves, so its placeholder can be inspected regardless of test order.
		settings: createLazyIcon(() => pendingImporter()),
		priority: createLazyIcon(() => staleImporter()),
	};

	return { getLoadableCoreIcon: (name: string) => coreIcons[name] ?? null };
});
jest.mock('../../src/utils/generated-lab-loadable-icons', () => {
	const React = jest.requireActual<typeof import('react')>('react');
	const labIcons: Record<string, React.ComponentType<NewCoreIconProps>> = {
		'ai-bot': React.lazy(async () => ({ default: await labImporter() })),
	};

	return { getLoadableLabIcon: (name: string) => labIcons[name] ?? null };
});

// Runtime imports follow the generated-registry mocks.
/* eslint-disable import/order */
import type { NewCoreIconProps } from '@atlaskit/icon/types';

import { getIcon } from '../../src/entry-points/get-icon';
import { IconSkeleton } from '../../src/entry-points/icon-skeleton';
import { LoadableCoreIcon } from '../../src/entry-points/loadable-core-icon';
import { LoadableIcon } from '../../src/entry-points/loadable-icon';
import { IconPlaceholder } from '../../src/icon-placeholder';
import { createIconApi } from '../../src/utils/create-icon-api';
/* eslint-enable import/order */

const TestIcon = ({ color, label, size, testId }: NewCoreIconProps): React.JSX.Element => (
	<span
		aria-label={label}
		data-color={color}
		data-size={typeof size === 'string' ? size : undefined}
		data-testid={testId}
		role="img"
	/>
);

const LabTestIcon = ({ label, testId }: NewCoreIconProps): React.JSX.Element => (
	<span aria-label={label} data-lab="true" data-testid={testId} role="img" />
);

const getPixels = (value: string): number => {
	const amount = Number.parseFloat(value);
	if (value.endsWith('pc')) {
		return amount * 16;
	}
	if (value.endsWith('pt')) {
		return amount * (4 / 3);
	}
	return amount;
};

describe('icon loader', () => {
	beforeEach(() => {
		addImporter.mockReset().mockResolvedValue(TestIcon);
		failingImporter.mockReset().mockResolvedValue(TestIcon);
		suspendedImporter.mockReset().mockResolvedValue(TestIcon);
		pendingImporter.mockReset().mockReturnValue(new Promise(() => {}));
		staleImporter.mockReset().mockResolvedValue(TestIcon);
		labImporter.mockReset().mockResolvedValue(LabTestIcon);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('getIcon', () => {
		it('loads core icons', async () => {
			await expect(getIcon('add')).resolves.toBe(TestIcon);
		});

		it('loads lab icons with the default set', async () => {
			await expect(getIcon('ai-bot')).resolves.toBe(LabTestIcon);
		});

		it('only resolves names in the requested set', async () => {
			await expect(getIcon('ai-bot', { set: 'core' })).resolves.toBeNull();
			await expect(getIcon('add', { set: 'lab' })).resolves.toBeNull();
			await expect(getIcon('ai-bot', { set: 'lab' })).resolves.toBe(LabTestIcon);
			await expect(getIcon('add', { set: 'core' })).resolves.toBe(TestIcon);
		});

		it('returns null for unsupported names', async () => {
			await expect(getIcon('unknown')).resolves.toBeNull();
		});
	});

	describe('createIconApi', () => {
		it('deduplicates concurrent loads and caches successful results', async () => {
			let resolve!: (component: typeof TestIcon) => void;
			const importer = jest.fn(
				() =>
					new Promise<typeof TestIcon>((promiseResolve) => {
						resolve = promiseResolve;
					}),
			);
			const api = createIconApi<NewCoreIconProps>(() => importer);

			const first = api.load('add');
			const second = api.load('add');
			expect(first).toBe(second);

			await Promise.resolve();
			resolve(TestIcon);
			await expect(first).resolves.toBe(TestIcon);
			await expect(api.load('add')).resolves.toBe(TestIcon);
			expect(importer).toHaveBeenCalledTimes(1);
		});

		it('evicts rejected requests so a later request can retry', async () => {
			const failure = new Error('chunk failed');
			const importer = jest
				.fn<Promise<typeof TestIcon>, []>()
				.mockRejectedValueOnce(failure)
				.mockResolvedValueOnce(TestIcon);
			const api = createIconApi<NewCoreIconProps>(() => importer);

			await expect(api.load('add')).rejects.toBe(failure);
			await expect(api.load('add')).resolves.toBe(TestIcon);
			expect(importer).toHaveBeenCalledTimes(2);
		});
	});

	describe('LoadableIcon', () => {
		it('forwards label, size, color and testId to the resolved icon', async () => {
			render(
				<LoadableIcon
					name="add"
					label="Add"
					size="small"
					color="var(--ds-icon-subtle)"
					testId="icon"
				/>,
			);

			// The labelled placeholder is also an `img` named "Add", so wait for the icon itself.
			const icon = await screen.findByTestId('icon');
			expect(icon).toHaveAccessibleName('Add');
			expect(icon).toHaveAttribute('data-size', 'small');
			expect(icon).toHaveAttribute('data-color', 'var(--ds-icon-subtle)');
			expect(icon).toHaveAttribute('data-testid', 'icon');
		});

		it('renders lab icons with the default set', async () => {
			render(<LoadableIcon name="ai-bot" label="AI bot" testId="icon" />);

			const icon = await screen.findByTestId('icon');
			expect(icon).toHaveAccessibleName('AI bot');
			expect(icon).toHaveAttribute('data-lab', 'true');
		});

		it.each([
			['ai-bot', 'core'],
			['add', 'lab'],
		] as const)('reports %s as unsupported with set %s', async (name, set) => {
			const onError = jest.fn();
			render(
				<LoadableIcon
					name={name}
					set={set}
					label=""
					fallback={<span>Missing icon</span>}
					onError={onError}
				/>,
			);

			expect(await screen.findByText('Missing icon')).toBeInTheDocument();
			expect(onError).toHaveBeenCalledWith({ name, reason: 'unsupported-name', set, type: 'icon' });
		});

		it('reports unsupported names once', async () => {
			const onError = jest.fn();
			render(
				<LoadableIcon
					name="unknown-icon"
					label="Unknown"
					fallback={<span>Missing icon</span>}
					onError={onError}
				/>,
			);

			expect(await screen.findByText('Missing icon')).toBeInTheDocument();
			expect(onError).toHaveBeenCalledTimes(1);
			expect(onError).toHaveBeenCalledWith({
				name: 'unknown-icon',
				reason: 'unsupported-name',
				set: 'both',
				type: 'icon',
			});
		});

		it('renders the Suspense fallback while a supported icon chunk loads', async () => {
			let resolve!: (component: typeof TestIcon) => void;
			suspendedImporter.mockReturnValueOnce(
				new Promise((promiseResolve) => {
					resolve = promiseResolve;
				}),
			);

			render(
				<LoadableIcon name="field" label="Field" loadingFallback={<span>Loading field</span>} />,
			);

			expect(screen.getByText('Loading field')).toBeInTheDocument();
			await act(async () => resolve(TestIcon));
			expect(await screen.findByRole('img', { name: 'Field' })).toBeInTheDocument();
		});

		it('reserves the icon space with a decorative placeholder for unlabelled icons', () => {
			render(<LoadableIcon name="settings" label="" size="small" testId="icon" />);

			const placeholder = screen.getByTestId('icon--placeholder');
			expect(placeholder).toHaveAttribute('aria-hidden', 'true');
			expect(placeholder).not.toHaveAttribute('role');
			expect(getPixels(getComputedStyle(placeholder).width)).toBe(12);
		});

		it('announces the label while a labelled icon loads', () => {
			render(<LoadableIcon name="settings" label="Settings" testId="icon" />);

			const placeholder = screen.getByRole('img', { name: 'Settings' });
			expect(placeholder).toBe(screen.getByTestId('icon--placeholder'));
			expect(placeholder).not.toHaveAttribute('aria-hidden');
		});

		it('announces the label when a labelled icon is unsupported', async () => {
			render(<LoadableIcon name="unknown-icon" label="Status" testId="icon" />);

			expect(await screen.findByRole('img', { name: 'Status' })).toBe(
				screen.getByTestId('icon--placeholder'),
			);
		});

		it('announces the label when a labelled icon fails to load', async () => {
			jest.spyOn(console, 'error').mockImplementation(jest.fn());
			failingImporter.mockRejectedValue(new Error('chunk failed'));
			const onError = jest.fn();

			render(<LoadableIcon name="cross" label="Close" testId="icon" onError={onError} />);

			await waitFor(() =>
				expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: 'load-failed' })),
			);
			expect(screen.getByRole('img', { name: 'Close' })).toBe(
				screen.getByTestId('icon--placeholder'),
			);
		});

		it('renders nothing for an unsupported name when the fallback is null', () => {
			const { container } = render(<LoadableIcon name="unknown-icon" label="" fallback={null} />);

			expect(container).toBeEmptyDOMElement();
		});

		it('renders the terminal fallback and reports a rejected lazy component', async () => {
			const failure = new Error('chunk failed');
			const onError = jest.fn();
			jest.spyOn(console, 'error').mockImplementation(jest.fn());
			failingImporter.mockRejectedValue(failure);

			const { container, rerender } = render(
				<LoadableIcon
					name="cross"
					label="Close"
					fallback={<span>Missing cross</span>}
					onError={onError}
				/>,
			);

			expect(await screen.findByText('Missing cross')).toBeInTheDocument();
			expect(onError).toHaveBeenCalledTimes(1);
			expect(onError).toHaveBeenCalledWith({
				cause: failure,
				name: 'cross',
				reason: 'load-failed',
				set: 'both',
				type: 'icon',
			});

			rerender(<LoadableIcon name="cross" label="" fallback={null} onError={onError} />);
			expect(container).toBeEmptyDOMElement();
			expect(onError).toHaveBeenCalledTimes(1);
		});

		it('ignores a stale resolution after the name changes', async () => {
			let resolveFirst!: (component: typeof TestIcon) => void;
			staleImporter.mockReturnValueOnce(
				new Promise((resolve) => {
					resolveFirst = resolve;
				}),
			);

			const { rerender } = render(<LoadableIcon name="priority" label="First" />);
			// The first icon must be loading, not cached, for the resolution below to be stale.
			expect(staleImporter).toHaveBeenCalledTimes(1);

			rerender(
				<LoadableIcon name="unknown-after-change" label="" fallback={<span>Second</span>} />,
			);

			await act(async () => resolveFirst(TestIcon));
			expect(await screen.findByText('Second')).toBeInTheDocument();
			expect(screen.queryByRole('img', { name: 'First' })).not.toBeInTheDocument();
		});
	});

	describe('LoadableCoreIcon', () => {
		it('renders core icons', async () => {
			render(<LoadableCoreIcon name="add" label="Add" size="small" testId="icon" />);

			const icon = await screen.findByTestId('icon');
			expect(icon).toHaveAccessibleName('Add');
			expect(icon).toHaveAttribute('data-size', 'small');
		});

		it('reports lab icons as unsupported', async () => {
			const onError = jest.fn();
			render(
				<LoadableCoreIcon
					name="ai-bot"
					label=""
					fallback={<span>Missing icon</span>}
					onError={onError}
				/>,
			);

			expect(await screen.findByText('Missing icon')).toBeInTheDocument();
			expect(labImporter).not.toHaveBeenCalled();
			expect(onError).toHaveBeenCalledWith({
				name: 'ai-bot',
				reason: 'unsupported-name',
				set: 'core',
				type: 'icon',
			});
		});

		it('announces the label while the icon loads', () => {
			render(<LoadableCoreIcon name="settings" label="Settings" />);

			expect(screen.getByRole('img', { name: 'Settings' })).toBeInTheDocument();
		});
	});

	describe('IconSkeleton', () => {
		it.each(['small', 'medium'] as const)(
			'matches the default placeholder dimensions at %s',
			(size) => {
				const { unmount } = render(
					<>
						<IconSkeleton size={size} testId="icon-skeleton" />
						<IconPlaceholder size={size} testId="icon-placeholder" />
					</>,
				);

				const iconSkeleton = screen.getByTestId('icon-skeleton--loading');
				const iconPlaceholder = screen.getByTestId('icon-placeholder--placeholder');

				expect(getPixels(getComputedStyle(iconSkeleton).width)).toBe(
					getPixels(getComputedStyle(iconPlaceholder).width),
				);
				expect(getPixels(getComputedStyle(iconSkeleton).height)).toBe(
					getPixels(getComputedStyle(iconPlaceholder).height),
				);
				unmount();
			},
		);

		it('announces a label and is decorative without one', () => {
			const { rerender } = render(<IconSkeleton label="Settings" testId="icon-skeleton" />);
			expect(screen.getByRole('img', { name: 'Settings' })).toContainElement(
				screen.getByTestId('icon-skeleton--loading'),
			);

			rerender(<IconSkeleton label="" testId="icon-skeleton" />);
			expect(screen.queryByRole('img')).not.toBeInTheDocument();
		});
	});
});
