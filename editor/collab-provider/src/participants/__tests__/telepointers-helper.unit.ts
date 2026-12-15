import type { ProviderParticipant, ReplaceStepPM, StepJson } from '@atlaskit/editor-common/collab';
import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { INTERNAL_ERROR_CODE, type ConnectionError } from '../../errors/internal-errors';
import { AcknowledgementResponseTypes } from '../../types';
import { telepointerCallback, telepointerFromStep } from '../telepointers-helper';

jest.mock('@atlaskit/ufo/experience-types');
jest.mock('@atlaskit/ufo/experience');

describe('telepointerCallback', () => {
	const startMock = jest.spyOn(UFOExperience.prototype, 'start');
	const successMock = jest.spyOn(UFOExperience.prototype, 'success');
	const failureMock = jest.spyOn(UFOExperience.prototype, 'failure');
	const abortMock = jest.spyOn(UFOExperience.prototype, 'abort');
	const metadataMock = jest.spyOn(UFOExperience.prototype, 'addMetadata');
	const documentAri = '69';
	const ackCallback = telepointerCallback(documentAri);

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should create a new ufo experience', () => {
		telepointerCallback(documentAri);
		expect(UFOExperience).toHaveBeenCalledWith('collab-provider.telepointer', {
			type: ExperienceTypes.Operation,
			performanceType: ExperiencePerformanceTypes.Custom,
			performanceConfig: {
				histogram: {
					[ExperiencePerformanceTypes.Custom]: {
						duration: '250_500_1000_1500_2000_3000_4000',
					},
				},
			},
		});
	});

	it('should start experience with ufo', () => {
		telepointerCallback(documentAri);
		expect(startMock).toHaveBeenCalledTimes(1);
	});

	it('should add the documentAri as metadata', () => {
		telepointerCallback(documentAri);
		expect(metadataMock).toHaveBeenCalledWith({
			documentAri: documentAri,
		});
	});

	it('should finish experience with ufo on success', () => {
		ackCallback({
			type: AcknowledgementResponseTypes.SUCCESS,
		});
		expect(successMock).toHaveBeenCalledTimes(1);
		expect(failureMock).not.toHaveBeenCalled();
		expect(abortMock).not.toHaveBeenCalled();
	});

	it('should finish experience with ufo on error', () => {
		const error = {
			message: 'Oh no we did a oopsie whoospie',
			data: { code: INTERNAL_ERROR_CODE.CONNECTION_ERROR },
		} satisfies ConnectionError;
		ackCallback({ type: AcknowledgementResponseTypes.ERROR, error });
		expect(metadataMock).toHaveBeenCalledWith({ error });
		expect(successMock).not.toHaveBeenCalled();
		expect(failureMock).toHaveBeenCalledTimes(1);
		expect(abortMock).not.toHaveBeenCalled();
	});

	it('should finish experience with ufo on abort', () => {
		ackCallback({
			// @ts-expect-error Verify an unrecognised acknowledgement is reported as a failure.
			type: 'herpaderp',
		});
		expect(successMock).not.toHaveBeenCalled();
		expect(failureMock).toHaveBeenCalledTimes(1);
		expect(abortMock).not.toHaveBeenCalled();
	});
});

describe('telepointerFromStep', () => {
	const sessionId = '666';
	const clientId = '420';
	const to = 69;
	const yaBoi: ProviderParticipant = {
		userId: '69',
		clientId: clientId,
		sessionId: sessionId,
		lastActive: 1999,
		name: 'Ya Boi',
		avatar: 'www.thelastairbender.com/image.png',
		email: 'fake.user@email.com',
	};
	const participants: ProviderParticipant[] = [yaBoi];
	const stepWithoutFrom: Omit<ReplaceStepPM, 'from'> = {
		to,
		stepType: 'replace',
		clientId: clientId,
		userId: '6198',
		structure: false,
		slice: {
			openStart: 0,
			openEnd: 0,
			content: [
				{
					type: 'text',
					text: 'a',
					attrs: {},
					marks: [],
					content: [],
				},
			],
		},
	};

	it('calculates correct telepointer when given valid step', () => {
		const validFrom = 69;
		const validStep: StepJson = { ...stepWithoutFrom, from: validFrom };

		const response = telepointerFromStep(participants, validStep);

		expect(response).toEqual({
			sessionId,
			selection: {
				type: 'textSelection',
				anchor: validFrom + 1,
				head: to + 1,
			},
			type: 'telepointer',
		});
	});

	it('returns undefined when given invalid step', () => {
		const invalidFrom = 68;
		const invalidStep: StepJson = { ...stepWithoutFrom, from: invalidFrom };

		const response = telepointerFromStep(participants, invalidStep);

		expect(response).toBeUndefined();
	});

	it('returns undefined when given no steps', () => {
		// @ts-expect-error Verify an empty step record from the server is ignored.
		const response = telepointerFromStep(participants, {});

		expect(response).toBeUndefined();
	});
});
