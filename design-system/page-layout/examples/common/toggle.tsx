/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { ChangeEventHandler, HTMLAttributes, ReactNode } from 'react';

import { cssMap, jsx } from '@atlaskit/css';

type ToggleProps = HTMLAttributes<HTMLInputElement> & {
	children: ReactNode;
	id: string;
	isChecked: boolean;
	onChange: ChangeEventHandler<HTMLInputElement>;
};

const labelStyles = cssMap({
	base: {
		display: 'block',
		whiteSpace: 'nowrap',
	},
});

const Toggle = ({ children, id, isChecked, onChange, ...props }: ToggleProps): JSX.Element => {
	return (
		<label htmlFor={id} css={labelStyles.base}>
			<input
				id={id}
				type="checkbox"
				onChange={onChange}
				checked={isChecked}
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
			/>
			{children}
		</label>
	);
};

export default Toggle;
