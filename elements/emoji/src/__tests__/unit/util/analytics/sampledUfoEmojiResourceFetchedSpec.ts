import { ProviderTypes } from '../../../../types';
import { clearSampled } from '../../../../util/analytics/clearSampled';
import { sampledUfoEmojiResourceFetched } from '../../../../util/analytics/sampledUfoEmojiResourceFetched';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';

const fetchedInstance = (providerType: ProviderTypes) =>
	ufoExperiences['emoji-resource-fetched'].getInstance(providerType);

describe('sampledUfoEmojiResourceFetched', () => {
	afterEach(() => {
		clearSampled();
		jest.restoreAllMocks();
	});

	it.each([
		ProviderTypes.SITE,
		ProviderTypes.STANDARD,
		ProviderTypes.ATLASSIAN,
		ProviderTypes.UNKNOWN,
		ProviderTypes.SINGLE,
	])('wraps the emoji-resource-fetched instance of the %s provider', async (providerType) => {
		const startSpy = jest
			.spyOn(fetchedInstance(providerType), 'start')
			.mockResolvedValue(undefined);

		const sampledExperience = sampledUfoEmojiResourceFetched(providerType);
		await sampledExperience.start({ samplingRate: 1 });

		expect(sampledExperience.id).toBe('emoji-resource-fetched');
		expect(sampledExperience.instanceId).toBe(providerType);
		expect(startSpy).toHaveBeenCalledTimes(1);
	});

	it('keeps the provider types apart', async () => {
		const siteStartSpy = jest
			.spyOn(fetchedInstance(ProviderTypes.SITE), 'start')
			.mockResolvedValue(undefined);
		const standardStartSpy = jest
			.spyOn(fetchedInstance(ProviderTypes.STANDARD), 'start')
			.mockResolvedValue(undefined);

		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).start({ samplingRate: 1 });

		expect(siteStartSpy).toHaveBeenCalledTimes(1);
		expect(standardStartSpy).not.toHaveBeenCalled();
	});

	it('applies sampling: an unsampled fetch is neither started nor failed', async () => {
		const instance = fetchedInstance(ProviderTypes.SITE);
		const startSpy = jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const failureSpy = jest.spyOn(instance, 'failure').mockResolvedValue(true);

		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).start({ samplingRate: 0 });
		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).failure();

		expect(startSpy).not.toHaveBeenCalled();
		expect(failureSpy).not.toHaveBeenCalled();
	});

	it('shares the sampling decision between calls for the same provider', async () => {
		const instance = fetchedInstance(ProviderTypes.SITE);
		jest.spyOn(instance, 'start').mockResolvedValue(undefined);
		const failureSpy = jest.spyOn(instance, 'failure').mockResolvedValue(true);

		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).start({ samplingRate: 1 });
		await sampledUfoEmojiResourceFetched(ProviderTypes.SITE).failure({
			metadata: { reason: 'failed' },
		});

		expect(failureSpy).toHaveBeenCalledWith({ metadata: { reason: 'failed' } });
	});
});
