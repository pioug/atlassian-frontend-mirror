import { components } from '../../generated/structured-content/components';
import type { ComponentMcpPayload } from './types';

export function loadAllComponents(): ComponentMcpPayload[] {
	return components;
}
