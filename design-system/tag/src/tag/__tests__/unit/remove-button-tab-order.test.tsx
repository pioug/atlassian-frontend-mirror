import React from 'react';

import Avatar from '@atlaskit/avatar/avatar';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import { default as AvatarTag } from '../../../tag-new/avatar-tag';
import { default as TagNew } from '../../../tag-new/tag-new';
import RemovableTag from '../../internal/removable';

type RemoveButtonProps = {
	isRemoveButtonTabbable?: boolean;
	onBeforeRemoveAction?: () => boolean;
	removeButtonId?: string;
};

const tags: [string, (props: RemoveButtonProps) => React.JSX.Element][] = [
	['RemovableTag', (props) => <RemovableTag text="Design" {...props} />],
	['TagNew', (props) => <TagNew text="Design" {...props} />],
	['AvatarTag', (props) => <AvatarTag type="user" text="Design" avatar={Avatar} {...props} />],
];

describe.each(tags)('%s remove button tab order', (_name, renderTag) => {
	const renderBetweenButtons = (props: RemoveButtonProps = {}) =>
		render(
			<React.Fragment>
				<button type="button">Before</button>
				{renderTag(props)}
				<button type="button">After</button>
			</React.Fragment>,
		);

	const getRemoveButton = () => screen.getByRole('button', { name: 'Remove Design' });

	it('is a tab stop by default', async () => {
		const user = userEvent.setup();
		renderBetweenButtons();
		expect(getRemoveButton()).not.toHaveAttribute('tabindex');

		await user.tab();
		await user.tab();

		expect(getRemoveButton()).toHaveFocus();
	});

	it('is skipped by Tab when isRemoveButtonTabbable is false', async () => {
		const user = userEvent.setup();
		renderBetweenButtons({ isRemoveButtonTabbable: false });
		expect(getRemoveButton()).toHaveAttribute('tabindex', '-1');

		await user.tab();
		await user.tab();

		expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
	});

	it('still requests removal on click when isRemoveButtonTabbable is false', async () => {
		const user = userEvent.setup();
		const onBeforeRemoveAction = jest.fn(() => false);
		renderBetweenButtons({ isRemoveButtonTabbable: false, onBeforeRemoveAction });

		await user.click(getRemoveButton());

		expect(onBeforeRemoveAction).toHaveBeenCalledTimes(1);
	});

	it('has no id by default', () => {
		renderBetweenButtons();

		expect(getRemoveButton()).not.toHaveAttribute('id');
	});

	it('applies removeButtonId to the remove button', () => {
		renderBetweenButtons({ removeButtonId: 'remove-design' });

		expect(getRemoveButton()).toHaveAttribute('id', 'remove-design');
	});
});
