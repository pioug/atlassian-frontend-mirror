import React from 'react';

import RelatedLinksBaseModal from '../../src/view/RelatedLinksModal/components/RelatedLinksBaseModal';
import RelatedLinksResolvingView from '../../src/view/RelatedLinksModal/views/resolving';
import VRTestWrapper from '../utils/vr-test-wrapper';

export default (): React.JSX.Element => (
	<VRTestWrapper viewport="modal">
		<RelatedLinksBaseModal onClose={() => {}} showModal={true}>
			<RelatedLinksResolvingView />
		</RelatedLinksBaseModal>
	</VRTestWrapper>
);
