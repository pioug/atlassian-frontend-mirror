import React, { useId, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { CardError } from '@atlaskit/media-card/cardError';
import { CardLoading } from '@atlaskit/media-card/cardLoading';
import { CardPlaceholder } from '@atlaskit/media-card/cardPlaceholder';

const dimensions = { width: 320, height: 180 };

export default function CardStaticStatesExample(): React.JSX.Element {
	const headingId = useId();
	const [isLoading, setIsLoading] = useState(false);
	const [preview, setPreview] = useState<string>();

	async function retryPreview() {
		setIsLoading(true);
		try {
			const attachment = new Blob(['Quarterly plan: review milestones and confirm owners.']);
			setPreview(await attachment.text());
		} catch {
			setPreview(undefined);
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<div>
			<section aria-labelledby={`${headingId}-placeholder`}>
				<h2 id={`${headingId}-placeholder`}>Preparing attachment preview</h2>
				<CardPlaceholder dimensions={dimensions} />
			</section>
			<section aria-labelledby={`${headingId}-loading`}>
				<h2 id={`${headingId}-loading`}>Loading quarterly plan.txt</h2>
				<div role="status">
					<CardLoading dimensions={dimensions} />
					<span>Loading quarterly plan.txt</span>
				</div>
			</section>
			<section aria-labelledby={`${headingId}-error`}>
				<h2 id={`${headingId}-error`}>Retry attachment preview</h2>
				<div role="status">
					{isLoading ? (
						<>
							<CardLoading dimensions={dimensions} />
							<p>Loading quarterly plan.txt</p>
						</>
					) : preview ? (
						<p>{preview}</p>
					) : (
						<>
							<CardError dimensions={dimensions} />
							<p>The preview could not be loaded.</p>
						</>
					)}
				</div>
				<Button isLoading={isLoading} onClick={retryPreview}>
					{preview ? 'Reload preview' : 'Retry preview'}
				</Button>
			</section>
		</div>
	);
}
