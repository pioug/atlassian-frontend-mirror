import { renderHook } from '@testing-library/react';

import type { EditorProps } from '@atlaskit/editor-core/editor';
import * as corePresetDefault from '@atlaskit/editor-core/preset-default';
import * as coreUseUniversalPreset from '@atlaskit/editor-core/preset-universal/useUniversalPreset';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { useDefaultPreset } from '../../entry-points/preset-default';
import { useUniversalPreset } from '../../entry-points/preset-universal-useUniversalPreset';
import * as standalonePresetDefault from '../../legacy/presets/default';
import * as standaloneUseUniversalPreset from '../../legacy/presets/useUniversalPreset';
import { describePreset, pluginNames } from './_preset-snapshot';

const GATE = 'platform_editor_standalone_use_copy';

const gates = [
	{ gate: 'off', setGate: () => failGate(GATE), usesCopy: false },
	{ gate: 'on', setGate: () => passGate(GATE), usesCopy: true },
] as const;

describe.each(gates)('hooks with the gate $gate', ({ setGate, usesCopy }) => {
	beforeEach(() => {
		setGate();
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('useDefaultPreset', () => {
		it('calls only the expected implementation', () => {
			const core = jest.spyOn(corePresetDefault, 'useDefaultPreset');
			const copy = jest.spyOn(standalonePresetDefault, 'useDefaultPreset');
			const options = { appearance: 'full-page' as const };

			renderHook(() => useDefaultPreset(options));

			expect(usesCopy ? copy : core).toHaveBeenCalledWith(options);
			expect(usesCopy ? core : copy).not.toHaveBeenCalled();
		});

		it('returns one preset, equal to the one createDefaultPreset builds', () => {
			const options = { appearance: 'full-page' as const };

			const { result } = renderHook(() => useDefaultPreset(options));

			expect(result.current).toHaveLength(1);
			// @ts-expect-error -- noUncheckedIndexedAccess: the assertion above verifies the preset exists.
			expect(describePreset(result.current[0])).toStrictEqual(
				describePreset(corePresetDefault.createDefaultPreset(options)),
			);
		});
	});

	describe('useUniversalPreset', () => {
		const props: EditorProps = { appearance: 'full-page', allowTables: true, allowPanel: true };

		it('calls only the expected implementation', () => {
			const core = jest.spyOn(coreUseUniversalPreset, 'useUniversalPreset');
			const copy = jest.spyOn(standaloneUseUniversalPreset, 'default');
			const options = {
				props,
				initialPluginConfiguration: { emojiPlugin: { disableAutoformat: true } },
			};

			renderHook(() => useUniversalPreset(options));

			expect(usesCopy ? copy : core).toHaveBeenCalledWith(options);
			expect(usesCopy ? core : copy).not.toHaveBeenCalled();
		});

		it('builds the plugins for the given props', () => {
			const { result } = renderHook(() => useUniversalPreset({ props }));
			const names = pluginNames(result.current);

			expect(names).toEqual(expect.arrayContaining(['base', 'table', 'panel']));
			expect(names).not.toContain('date');
		});

		it('returns the same preset when re-rendered with unchanged props', () => {
			const { result, rerender } = renderHook(
				(hookProps: EditorProps) => useUniversalPreset({ props: hookProps }),
				{ initialProps: props },
			);
			const first = result.current;

			rerender({ ...props });

			expect(result.current).toBe(first);
		});

		it('returns the same preset when a prop that does not affect the preset changes', () => {
			const { result, rerender } = renderHook(
				(hookProps: EditorProps) => useUniversalPreset({ props: hookProps }),
				{ initialProps: props },
			);
			const first = result.current;

			rerender({ ...props, allowDate: true });

			expect(result.current).toBe(first);
		});

		it.each([
			['appearance', { appearance: 'comment' }],
			['placeholder', { placeholder: 'Type something' }],
			['allowUndoRedoButtons', { allowUndoRedoButtons: true }],
			['persistScrollGutter', { persistScrollGutter: true }],
			['sanitizePrivateContent', { sanitizePrivateContent: true }],
		] as Array<[string, Partial<EditorProps>]>)(
			'creates a new preset when %s changes',
			(_name, change) => {
				const { result, rerender } = renderHook(
					(hookProps: EditorProps) => useUniversalPreset({ props: hookProps }),
					{ initialProps: props },
				);
				const first = result.current;

				rerender({ ...props, ...change });

				expect(result.current).not.toBe(first);
			},
		);
	});
});

describe('useUniversalPreset when the gate changes', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('keeps the implementation it mounted with', () => {
		const core = jest.spyOn(coreUseUniversalPreset, 'useUniversalPreset');
		const copy = jest.spyOn(standaloneUseUniversalPreset, 'default');
		const props: EditorProps = { appearance: 'full-page' };

		// Editor gates default to on in unit tests, so this hook mounts with the copy.
		const first = renderHook(() => useUniversalPreset({ props }));
		expect(copy).toHaveBeenCalled();
		copy.mockClear();

		failGate(GATE);
		first.rerender();

		expect(copy).toHaveBeenCalled();
		expect(core).not.toHaveBeenCalled();

		// A hook mounted after the change uses the new value.
		renderHook(() => useUniversalPreset({ props }));
		expect(core).toHaveBeenCalled();
	});
});

describe('useUniversalPreset parity', () => {
	it('the copy builds the same preset as the editor-core original', () => {
		const props: EditorProps = { appearance: 'full-page', allowTables: true, allowPanel: true };

		const original = renderHook(() => coreUseUniversalPreset.useUniversalPreset({ props }));
		const copy = renderHook(() => standaloneUseUniversalPreset.default({ props }));

		expect(describePreset(copy.result.current)).toStrictEqual(
			describePreset(original.result.current),
		);
	});
});
