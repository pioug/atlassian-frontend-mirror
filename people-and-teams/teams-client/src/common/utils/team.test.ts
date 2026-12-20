import { fixedTeamMemberships } from '../../mocks/fixed-team-memberships';
import { type TeamMembership } from '../../types/membership';

export function isInvited(member?: TeamMembership): member is TeamMembership & boolean {
	return !!member && member.state === 'INVITED';
}

export const isNonMember = (member?: TeamMembership): boolean =>
	!member || member.state === 'ALUMNI';

export const isRequestingJoin = (member?: TeamMembership): boolean =>
	!!member && member.state === 'REQUESTING_TO_JOIN';

export const isMember = (member?: TeamMembership): boolean =>
	!!member && member.state === 'FULL_MEMBER';

const teamMember = fixedTeamMemberships(1)[0];

describe('team utils', () => {
	it('checks if the member is invited to them team', () => {
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isInvited({ ...teamMember, state: 'INVITED' })).toBe(true);
	});

	it('checks if the user is a non-member of the team', () => {
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isNonMember({ ...teamMember, state: 'ALUMNI' })).toBe(true);
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isNonMember({ ...teamMember, state: 'INVITED' })).toBe(false);
	});

	it('checks if a user is requesting to join the team', () => {
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isRequestingJoin({ ...teamMember, state: 'REQUESTING_TO_JOIN' })).toBe(true);
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isRequestingJoin({ ...teamMember, state: 'INVITED' })).toBe(false);
	});

	it('checks if the user is a member of the team', () => {
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isMember({ ...teamMember, state: 'FULL_MEMBER' })).toBe(true);
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		expect(isMember({ ...teamMember, state: 'INVITED' })).toBe(false);
	});
});
