import * as corePresetDefault from '@atlaskit/editor-core/preset-default';
import * as coreUniversal from '@atlaskit/editor-core/preset-universal/universal';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { createDefaultPreset } from '../../entry-points/preset-default';
import { createUniversalPresetInternal } from '../../entry-points/preset-universal-universal';
import * as standalonePresetDefault from '../../legacy/presets/default';
import * as standaloneUniversal from '../../legacy/presets/universal';

const GATE = 'platform_editor_standalone_use_copy';

describe('@atlaskit/tmp-editor-deprecated-standalone entry points', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('preset-default', () => {
		it('uses the editor-core original when the gate is off', () => {
			failGate(GATE);
			const core = jest.spyOn(corePresetDefault, 'createDefaultPreset');
			const copy = jest.spyOn(standalonePresetDefault, 'createDefaultPreset');

			createDefaultPreset({});

			expect(core).toHaveBeenCalledTimes(1);
			expect(copy).not.toHaveBeenCalled();
		});

		it('uses the copy when the gate is on', () => {
			passGate(GATE);
			const core = jest.spyOn(corePresetDefault, 'createDefaultPreset');
			const copy = jest.spyOn(standalonePresetDefault, 'createDefaultPreset');

			createDefaultPreset({});

			expect(copy).toHaveBeenCalledTimes(1);
			expect(core).not.toHaveBeenCalled();
		});

		it('builds the same plugins as the editor-core original', () => {
			const fromCore = corePresetDefault
				.createDefaultPreset({})
				.build()
				.map((plugin) => plugin.name);
			const fromCopy = standalonePresetDefault
				.createDefaultPreset({})
				.build()
				.map((plugin) => plugin.name);

			expect(fromCopy).toEqual(fromCore);
		});
	});

	describe('preset-universal/universal', () => {
		const options = { appearance: 'full-page' as const, props: {}, featureFlags: {} };

		it('uses the editor-core original when the gate is off', () => {
			failGate(GATE);
			const core = jest.spyOn(coreUniversal, 'createUniversalPresetInternal');
			const copy = jest.spyOn(standaloneUniversal, 'default');

			createUniversalPresetInternal(options);

			expect(core).toHaveBeenCalledTimes(1);
			expect(copy).not.toHaveBeenCalled();
		});

		it('uses the copy when the gate is on', () => {
			passGate(GATE);
			const core = jest.spyOn(coreUniversal, 'createUniversalPresetInternal');
			const copy = jest.spyOn(standaloneUniversal, 'default');

			createUniversalPresetInternal(options);

			expect(copy).toHaveBeenCalledTimes(1);
			expect(core).not.toHaveBeenCalled();
		});
	});
});
