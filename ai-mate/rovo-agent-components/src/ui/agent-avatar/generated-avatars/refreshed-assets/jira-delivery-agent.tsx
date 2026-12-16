import React from 'react';

type RefreshedAvatarProps = {
	size: number;
	primaryColor: string;
	iconColor: string;
};

export default function RefreshedJiraDeliveryAgentAvatar({
	size,
	primaryColor,
	iconColor,
}: RefreshedAvatarProps): React.JSX.Element {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 52 52"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			focusable="false"
			data-testid="refreshed-agent-avatar"
		>
			<rect width="52" height="52" fill={primaryColor} />
			<path
				d="M36.5 15.5L12.5 23.7123L21.5852 28.2552L26.7501 23.092L28.871 25.2137L23.7068 30.3763L28.2499 39.4623L36.5 15.5Z"
				fill={iconColor}
			/>
		</svg>
	);
}
