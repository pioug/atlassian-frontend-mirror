import * as reactionsUfo from '../ufo';
import { MemoryReactionsStore, ReactionConsumer, ufoExperiences } from './index';
import {
	MemoryReactionsStore as StoreImplementation,
	ufoExperiences as experiences,
} from './MemoryReactionsStore';
import { ReactionConsumer as ConsumerImplementation } from './ReactionConsumer';

it('exposes the store implementations and shared experiences through the public entry point', () => {
	expect(MemoryReactionsStore).toBe(StoreImplementation);
	expect(ReactionConsumer).toBe(ConsumerImplementation);
	expect(ufoExperiences).toBe(experiences);
});

it('forwards the render instance identifier and returns its sampled experience', () => {
	const experience = reactionsUfo.sampledReactionsRendered('expected-experience');
	const sampledReactionsRendered = jest
		.spyOn(reactionsUfo, 'sampledReactionsRendered')
		.mockReturnValue(experience);
	try {
		expect(ufoExperiences.render('container-instance')).toBe(experience);
		expect(sampledReactionsRendered).toHaveBeenCalledTimes(1);
		expect(sampledReactionsRendered).toHaveBeenCalledWith('container-instance');
	} finally {
		sampledReactionsRendered.mockRestore();
	}
});
