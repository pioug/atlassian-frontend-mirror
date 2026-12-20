export const decodeJwtToken = (token: string): { clientId?: string } => {
	// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
	return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
};
