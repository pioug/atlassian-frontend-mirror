import { extractSmartLinkTitle } from '@atlaskit/link-extractors/extract-smart-link-title';
import { extractSmartLinkUrl } from '@atlaskit/link-extractors/extract-smart-link-url';
import type { SmartLinkResponse } from '@atlaskit/linking-types/smart-link';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { SmartLinkStatus } from '../../constants';
import type { LinkTitle } from '../../state/flexible-ui-context/types';
import { getAssetsName } from '../../utils/get-assets-name';

const extractLinkTitle = (
	status?: string,
	propUrl?: string,
	response?: SmartLinkResponse,
	onClick?: React.EventHandler<React.MouseEvent | React.KeyboardEvent>,
	onAuxClick?: React.EventHandler<React.MouseEvent>,
	onContextMenu?: React.EventHandler<React.MouseEvent>,
): LinkTitle | undefined => {
	const responseUrl = extractSmartLinkUrl(response);

	const url = status === SmartLinkStatus.Resolved ? (responseUrl ?? propUrl) : propUrl;
	const name = extractSmartLinkTitle(response);

	const text = status === SmartLinkStatus.Resolved ? (name ?? responseUrl ?? propUrl) : propUrl;

	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	if (fg('assets_smart_link_fe_display_name') && status === SmartLinkStatus.Resolved) {
		const assetsName = getAssetsName(response);
		if (assetsName) {
			return { assetsName, onClick, onAuxClick, onContextMenu, text, url };
		}
	}

	return { onClick, onAuxClick, onContextMenu, text, url };
};

export default extractLinkTitle;
