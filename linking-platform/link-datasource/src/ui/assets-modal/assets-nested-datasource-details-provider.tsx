import {
	type AssetsNestedDatasourceDetails,
	type UseAssetsNestedDatasourceDetailsProps,
	useAssetsNestedDatasourceDetails,
} from './use-assets-nested-datasource-details';

export const AssetsNestedDatasourceDetailsProvider = ({
	children,
	...props
}: UseAssetsNestedDatasourceDetailsProps & {
	children: (details: AssetsNestedDatasourceDetails) => JSX.Element;
}): JSX.Element => children(useAssetsNestedDatasourceDetails(props));
