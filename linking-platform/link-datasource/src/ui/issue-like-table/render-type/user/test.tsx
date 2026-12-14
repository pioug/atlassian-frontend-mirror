import React from 'react';

import { act, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import type { WidthObserver } from '@atlaskit/width-detector/width-observer';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import UserType, { PEOPLE_NAMED_CHIP_LIMIT, USER_TYPE_TEST_ID, type UserProps } from './index';

const trelloAvatarSource = 'https://example.test/trello-avatar.png';

let mockInnerSetWidth: Function | undefined;

const setWidth = (width: number) =>
	typeof mockInnerSetWidth === 'function' ? mockInnerSetWidth(width) : undefined;

type WidthObserverType = typeof WidthObserver;

jest.mock('@atlaskit/width-detector/width-observer', () => ({
	...jest.requireActual('@atlaskit/width-detector/width-observer'),
	WidthObserver: ((props) => {
		mockInnerSetWidth = props.setWidth;
		return null;
	}) as WidthObserverType,
}));

const buildPeople = (count: number): UserProps[] =>
	new Array(count).fill(null).map((_, index) => ({ displayName: `Person ${index}` }));

describe('User Type', () => {
	const setup = (props: UserProps[] = [], options?: { showNamedChips?: boolean }) => {
		return render(
			<IntlProvider locale="en">
				<UserType showNamedChips={options?.showNamedChips} users={props} />
			</IntlProvider>,
		);
	};

	it('renders with display name as Unassigned when no parameters passed', async () => {
		const { queryByTestId } = setup([{}]);

		const el = queryByTestId(USER_TYPE_TEST_ID);

		expect(el).toBeInTheDocument();
		expect(el).toHaveTextContent('Unassigned');
	});

	it('renders Unassigned when the only user value is undefined', async () => {
		const { queryByTestId } = setup([undefined as unknown as UserProps]);

		const el = queryByTestId(USER_TYPE_TEST_ID);

		expect(el).toBeInTheDocument();
		expect(el).toHaveTextContent('Unassigned');
	});

	it('renders with the passed in displayName', async () => {
		const user = [
			{
				displayName: 'UNCLE_BOB',
			},
		];
		const { queryByTestId } = setup(user);

		const el = queryByTestId(USER_TYPE_TEST_ID);

		expect(el).toBeInTheDocument();
		expect(el).toHaveTextContent('UNCLE_BOB');
		expect(el).not.toHaveAttribute('data-lozenge');
	});

	it('renders with the passed in avatarSource as img src', async () => {
		const user = [
			{
				displayName: 'UNCLE_BOB',
				avatarSource: trelloAvatarSource,
			},
		];
		setup(user);

		const userContainer = screen.queryByTestId(USER_TYPE_TEST_ID);
		const img = screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar--image`);

		expect(userContainer).toBeInTheDocument();
		expect(img).toBeInTheDocument();
		expect(img).toHaveAttribute('src', trelloAvatarSource);
	});

	it('renders each People value as a lozenge when showNamedChips is set', async () => {
		passGate('assets_tempeh_lol_people_user');

		const users = [
			{
				displayName: 'Ayush Gupta',
			},
			{
				displayName: 'jira-software-users',
			},
		];

		setup(users, { showNamedChips: true });

		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--avatar-group`)).not.toBeInTheDocument();
		expect(screen.getByTestId(USER_TYPE_TEST_ID)).toHaveTextContent('Ayush Gupta');
		expect(screen.getByTestId(USER_TYPE_TEST_ID)).toHaveTextContent('jira-software-users');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-0`)).toHaveAttribute('data-lozenge', 'true');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-1`)).toHaveAttribute('data-lozenge', 'true');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-0`)).toHaveTextContent('Ayush Gupta');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-1`)).toHaveTextContent('jira-software-users');
	});

	it('renders a single People value as a shrink-wrapped lozenge', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup([{ displayName: 'Sunayana Agarwal' }], { showNamedChips: true });

		const chip = screen.getByTestId(USER_TYPE_TEST_ID);
		expect(chip).toHaveAttribute('data-lozenge', 'true');
		expect(chip.tagName).toBe('SPAN');
		expect(chip).toHaveTextContent('Sunayana Agarwal');
	});

	it('renders PeopleGroupIcon for People named chips with type group', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(
			[
				{
					displayName: 'jira-software-users',
					type: 'group',
				},
			],
			{ showNamedChips: true },
		);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--avatar`)).not.toBeInTheDocument();
		expect(screen.getByTestId(USER_TYPE_TEST_ID)).toHaveTextContent('jira-software-users');
	});

	it('renders Avatar for People named chips with type user', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(
			[
				{
					displayName: 'Ayush Gupta',
					avatarSource: trelloAvatarSource,
					type: 'user',
				},
			],
			{ showNamedChips: true },
		);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).not.toBeInTheDocument();
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar--image`)).toHaveAttribute(
			'src',
			trelloAvatarSource,
		);
	});

	it('renders PeopleGroupIcon for unhydrated group ARI displayName fallback', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(
			[
				{
					displayName: 'ari:cloud:identity::group/712020:abc',
				},
			],
			{ showNamedChips: true },
		);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--avatar`)).not.toBeInTheDocument();
	});

	it('keeps a person Avatar for a single user-type group when People named chips are off', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup([
			{
				displayName: 'jira-software-users',
				type: 'group',
			},
		]);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).not.toBeInTheDocument();
	});

	it('does not treat a free-text displayName that contains /group/ as a group', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup([{ displayName: 'Alice /group/ fans' }], { showNamedChips: true });

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).not.toBeInTheDocument();
	});

	it('keeps a person Avatar for group identity when the LoL People gate is off', async () => {
		failGate('assets_tempeh_lol_people_user');

		setup(
			[
				{
					displayName: 'jira-software-users',
					type: 'group',
				},
			],
			{ showNamedChips: true },
		);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).not.toBeInTheDocument();
	});

	it('keeps avatarGroup for multi-value named chips when the LoL People gate is off', async () => {
		failGate('assets_tempeh_lol_people_user');

		setup(
			[
				{
					displayName: 'Ayush Gupta',
				},
				{
					displayName: 'jira-software-users',
					type: 'group',
				},
			],
			{ showNamedChips: true },
		);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar-group`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}-0`)).not.toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).not.toBeInTheDocument();
	});

	it('keeps avatarGroup for multi-valued user attributes even when the LoL People gate is on', async () => {
		passGate('assets_tempeh_lol_people_user');

		const users = [
			{
				displayName: 'Ayush Gupta',
				type: 'user' as const,
			},
			{
				displayName: 'jira-software-users',
				type: 'group' as const,
			},
		];

		setup(users);

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar-group`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}-0`)).not.toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--group-icon`)).not.toBeInTheDocument();
	});

	it('renders all People lozenges when there are exactly 20 values', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT), { showNamedChips: true });

		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--people-count`)).not.toBeInTheDocument();
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-0`)).toHaveTextContent('Person 0');
		expect(
			screen.getByTestId(`${USER_TYPE_TEST_ID}-${PEOPLE_NAMED_CHIP_LIMIT - 1}`),
		).toHaveTextContent(`Person ${PEOPLE_NAMED_CHIP_LIMIT - 1}`);
	});

	it('collapses more than 20 People values into a count lozenge', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT + 2), { showNamedChips: true });

		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}-0`)).not.toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--avatar-group`)).not.toBeInTheDocument();
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`)).toHaveTextContent(
			`People${PEOPLE_NAMED_CHIP_LIMIT + 2}`,
		);
	});

	it('opens a searchable People list modal from the count lozenge', async () => {
		passGate('assets_tempeh_lol_people_user');
		const user = userEvent.setup({ delay: null });

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT + 2), { showNamedChips: true });

		await user.click(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`));

		expect(await screen.findByTestId(`${USER_TYPE_TEST_ID}--people-modal`)).toBeInTheDocument();
		expect(screen.getByText(`Linked people: ${PEOPLE_NAMED_CHIP_LIMIT + 2}`)).toBeInTheDocument();
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-list`)).toBeInTheDocument();
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-0`)).not.toHaveAttribute('data-lozenge');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-0`)).toHaveTextContent('Person 0');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-21`)).toHaveTextContent('Person 21');
	});

	it('filters the People list modal by display name', async () => {
		passGate('assets_tempeh_lol_people_user');
		const user = userEvent.setup({ delay: null });

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT + 2), { showNamedChips: true });

		await user.click(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`));
		await user.type(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-search`), 'Person 21');

		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}-0`)).not.toBeInTheDocument();
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-21`)).toHaveTextContent('Person 21');
	});

	it('shows the exact People count when there are more than 99 values', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(buildPeople(120), { showNamedChips: true });

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`)).toHaveTextContent('People120');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`)).not.toHaveTextContent('99+');
	});

	it('labels the People modal search field for assistive tech', async () => {
		passGate('assets_tempeh_lol_people_user');
		const user = userEvent.setup({ delay: null });

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT + 2), { showNamedChips: true });

		await user.click(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`));

		expect(await screen.findByLabelText('Search people')).toBeInTheDocument();
	});

	it('exposes the People modal values as a list', async () => {
		passGate('assets_tempeh_lol_people_user');
		const user = userEvent.setup({ delay: null });

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT + 2), { showNamedChips: true });

		await user.click(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`));

		const peopleList = await screen.findByTestId(`${USER_TYPE_TEST_ID}--people-list`);
		expect(peopleList.tagName).toBe('UL');
		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}-0`).tagName).toBe('LI');
	});

	it('labels the group icon in the People modal list', async () => {
		passGate('assets_tempeh_lol_people_user');
		const user = userEvent.setup({ delay: null });

		setup(
			[
				...buildPeople(PEOPLE_NAMED_CHIP_LIMIT),
				{ displayName: 'jira-software-users', type: 'group' },
			],
			{ showNamedChips: true },
		);

		await user.click(screen.getByTestId(`${USER_TYPE_TEST_ID}--people-count`));

		expect(
			await screen.findByTestId(`${USER_TYPE_TEST_ID}-${PEOPLE_NAMED_CHIP_LIMIT}--group-icon`),
		).toHaveAccessibleName('Group');
	});

	it('keeps avatarGroup for more than 20 user-attribute values when the People gate is on', async () => {
		passGate('assets_tempeh_lol_people_user');

		setup(buildPeople(PEOPLE_NAMED_CHIP_LIMIT + 2));

		expect(screen.getByTestId(`${USER_TYPE_TEST_ID}--avatar-group`)).toBeInTheDocument();
		expect(screen.queryByTestId(`${USER_TYPE_TEST_ID}--people-count`)).not.toBeInTheDocument();
	});

	it('renders with avatarGroup when provided information of multiple users', async () => {
		const users = [
			{
				displayName: 'UNCLE_BEN',
			},
			{
				displayName: 'AUNT_MAY',
			},
			{
				displayName: 'PETER_PARKER',
			},
			{
				displayName: 'MATT_MURDOCK',
			},
			{
				displayName: 'MILES_MORALES',
			},
		];

		setup(users);

		const usersContainer = screen.queryByTestId(`${USER_TYPE_TEST_ID}--avatar-group`);

		expect(usersContainer).toBeInTheDocument();
		expect(screen.queryByTestId(USER_TYPE_TEST_ID)).toBeNull();
	});

	it('renders avatarGroup with displayNames of maxCount - 1 avatar images if number of users is more than maxCount', async () => {
		const users = [
			{
				displayName: 'UNCLE_BOB',
			},
			{
				displayName: 'UNCLE_BEN',
			},
			{
				displayName: 'AUNT_MAY',
			},
			{
				displayName: 'PETER_PARKER',
			},
			{
				displayName: 'MATT_MURDOCK',
			},
			{
				displayName: 'MILES_MORALES',
			},
		];
		const maxCount = 5;

		setup(users);

		const usersContainer = screen.queryByTestId(`${USER_TYPE_TEST_ID}--avatar-group`);

		expect(usersContainer).toHaveTextContent('UNCLE_BOB');
		expect(usersContainer).toHaveTextContent('UNCLE_BEN');
		expect(usersContainer).toHaveTextContent('AUNT_MAY');
		expect(usersContainer).toHaveTextContent('PETER_PARKER');
		expect(usersContainer).toHaveTextContent(`+${users.length - maxCount + 1}`);
	});

	describe('when column width changes', () => {
		const assertMaxCount = async (
			userCount: number,
			availableWidth: number,
			expectedAvatarCircles: number,
		) => {
			const users = new Array(userCount).fill(null).map((i) => ({ displayName: `UNCLE_BOB_${i}` }));

			const { getByTestId } = setup(users);

			act(() => setWidth(availableWidth));

			// AvatarGroup swaps avatars through ExitingPersistence, so the count settles after the exit.
			// Each avatar and the overflow button render as one list item.
			await waitFor(() =>
				expect(
					Array.from(getByTestId(`${USER_TYPE_TEST_ID}--avatar-group`).children).filter(
						(child) => child.tagName !== 'STYLE',
					),
				).toHaveLength(expectedAvatarCircles),
			);
		};

		it('should return 1 avatar image when width is not enough to display any images', async () => {
			await assertMaxCount(5, 15, 1);
		});

		it('should return 1 avatar image when width is just enough to display an image', async () => {
			await assertMaxCount(5, 29, 1);
		});

		it('should return 1 avatar image when width is exactly enough to display 2 images (48px)', async () => {
			await assertMaxCount(5, 48, 1);
		});

		it('should return 2 avatar images with enough width', async () => {
			await assertMaxCount(5, 50, 2);
		});

		it('should return 5 avatar images with enough width', async () => {
			await assertMaxCount(5, 110, 5);
		});

		it('should return 5 avatar images with 10 users and enough width', async () => {
			await assertMaxCount(10, 1000, 5);
		});
	});
	it('should capture and report a11y violations', async () => {
		const users = [
			{
				displayName: 'UNCLE_BOB',
			},
			{
				displayName: 'UNCLE_BEN',
			},
			{
				displayName: 'AUNT_MAY',
			},
			{
				displayName: 'PETER_PARKER',
			},
			{
				displayName: 'MATT_MURDOCK',
			},
			{
				displayName: 'MILES_MORALES',
			},
		];
		const { container } = render(
			<IntlProvider locale="en">
				<UserType users={users} />
			</IntlProvider>,
		);
		await expect(container).toBeAccessible();
	});
});
