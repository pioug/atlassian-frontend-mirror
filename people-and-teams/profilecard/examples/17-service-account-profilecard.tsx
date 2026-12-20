import React from 'react';

import { ProfilecardInternal as ProfileCard } from '../src/components/User/ProfilecardInternal';
import profiles from '../src/mocks/profile-data';
import ExampleWrapper from './helper/example-wrapper';
import { MainStage } from './helper/main-stage';

// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
const avatarImage = profiles[4].User.avatarUrl;

export default function Example(): React.JSX.Element {
	return (
		<ExampleWrapper>
			<MainStage>
				<ProfileCard
					avatarUrl={avatarImage}
					fullName="Service account"
					meta="Service"
					nickname="sa"
					email="service@serviceaccount.atlassian.com"
					timestring="18:45"
					location="AWS"
					isServiceAccount={true}
					actions={[
						{
							label: 'View profile',
							id: 'view-profile',
							callback: () => {},
						},
					]}
					reportingLinesProfileUrl="/"
					onReportingLinesClick={(user) => {
						console.log('Clicked on ' + user.pii?.name);
					}}
				/>
			</MainStage>
		</ExampleWrapper>
	);
}
