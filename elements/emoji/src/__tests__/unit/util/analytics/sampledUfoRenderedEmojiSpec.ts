import { clearSampled } from '../../../../util/analytics/clearSampled';
import { sampledUfoRenderedEmoji } from '../../../../util/analytics/sampledUfoRenderedEmoji';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';

const renderedInstance = (instanceId: string) =>
	ufoExperiences['emoji-rendered'].getInstance(instanceId);

describe('sampledUfoRenderedEmoji', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	it('wraps the emoji-rendered instance keyed by the emoji id', async () => {
		const startSpy = jest
			.spyOn(renderedInstance('rendered-spec-id'), 'start')
			.mockResolvedValue(undefined);

		const sampledExperience = sampledUfoRenderedEmoji({
			id: 'rendered-spec-id',
			shortName: ':rendered-spec:',
		});
		await sampledExperience.start({ samplingRate: 1 });

		expect(sampledExperience.id).toBe('emoji-rendered');
		expect(sampledExperience.instanceId).toBe('rendered-spec-id');
		expect(startSpy).toHaveBeenCalledTimes(1);
	});

	it.each([
		['missing', undefined],
		['empty', ''],
	])(
		'falls back to the instance keyed by the short name when the emoji id is %s',
		async (_description, id) => {
			const startSpy = jest
				.spyOn(renderedInstance(':rendered-spec-short-name:'), 'start')
				.mockResolvedValue(undefined);

			const sampledExperience = sampledUfoRenderedEmoji({
				id,
				shortName: ':rendered-spec-short-name:',
			});
			await sampledExperience.start({ samplingRate: 1 });

			expect(sampledExperience.instanceId).toBe(':rendered-spec-short-name:');
			expect(startSpy).toHaveBeenCalledTimes(1);
		},
	);

	it('prefers the emoji id over the short name', () => {
		const sampledExperience = sampledUfoRenderedEmoji({
			id: 'rendered-spec-preferred-id',
			shortName: ':rendered-spec-ignored:',
		});

		expect(sampledExperience.instanceId).toBe('rendered-spec-preferred-id');
	});

	it('applies sampling: an unsampled emoji is neither started nor completed', async () => {
		const instance = renderedInstance('rendered-spec-unsampled');
		const startSpy = jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const successSpy = jest.spyOn(instance, 'success').mockResolvedValue(true);
		const emojiId = { id: 'rendered-spec-unsampled', shortName: ':rendered-spec:' };

		await sampledUfoRenderedEmoji(emojiId).start({ samplingRate: 0 });
		await sampledUfoRenderedEmoji(emojiId).success();

		expect(startSpy).not.toHaveBeenCalled();
		expect(successSpy).not.toHaveBeenCalled();
	});

	it('shares the sampling decision between calls for the same emoji', async () => {
		const instance = renderedInstance('rendered-spec-shared');
		jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const successSpy = jest.spyOn(instance, 'success').mockResolvedValue(true);
		const emojiId = { id: 'rendered-spec-shared', shortName: ':rendered-spec:' };

		await sampledUfoRenderedEmoji(emojiId).start({ samplingRate: 1 });
		await sampledUfoRenderedEmoji(emojiId).success({ metadata: { reason: 'loaded' } });

		expect(successSpy).toHaveBeenCalledWith({ metadata: { reason: 'loaded' } });
	});
});
