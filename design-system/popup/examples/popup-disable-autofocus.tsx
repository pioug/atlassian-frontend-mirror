/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type FC, useEffect, useId, useState } from 'react';

import { css, jsx } from '@compiled/react';

import Button from '@atlaskit/button/default/button';
import { Popup } from '@atlaskit/popup/popup';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

const spacerStyles = css({
	margin: '250px',
});

const sizedContentStyles = css({
	height: '80px',
	alignItems: 'center',
	overflow: 'auto',
	paddingBlockEnd: token('space.400'),
	paddingBlockStart: token('space.400'),
	paddingInlineEnd: token('space.400'),
	paddingInlineStart: token('space.400'),
	textAlign: 'center',
	verticalAlign: 'center',
});

const PopupContent: FC = () => {
	return (
		<div id="popup-content" css={sizedContentStyles}>
			Lorem ipsum dolor sit amet consectetur adipisicing elit. Ipsum fugit aut reiciendis fuga
			praesentium illo rerum, libero, placeat deleniti inventore odit incidunt laborum qui nam
			voluptatum iusto voluptas sapiente magnam?
		</div>
	);
};

export default (): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	const hintId = useId();

	useEffect(() => {
		const input = document.querySelector('input');
		input && input.focus();
	});

	return (
		<div id="container" css={spacerStyles}>
			<Popup
				shouldRenderToParent
				testId="popup"
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
				content={() => <PopupContent />}
				trigger={(triggerProps) => (
					<Button
						id="popup-trigger"
						{...triggerProps}
						onClick={() => setIsOpen(!isOpen)}
						testId="popup-trigger"
					>
						{isOpen ? 'Close' : 'Open'} Popup
					</Button>
				)}
				placement="bottom"
				autoFocus={false}
			/>
			<Textfield testId="focused-input" aria-label="Focus example" aria-describedby={hintId} />
			<p id={hintId}>This should keep focus</p>
		</div>
	);
};
