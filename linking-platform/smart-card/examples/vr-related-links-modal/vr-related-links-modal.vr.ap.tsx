import React from 'react';

import RelatedLinksBaseModal from '../../src/view/RelatedLinksModal/components/RelatedLinksBaseModal';
import VRTestWrapper from '../utils/vr-test-wrapper';

export default (): React.JSX.Element => (
	<VRTestWrapper viewport="modal">
		<RelatedLinksBaseModal onClose={() => {}} showModal={true} children={undefined} />
	</VRTestWrapper>
);
