/** Identifies a local transaction within its normal undo group. */
export const HISTORY_EVENT_META = 'historyEvent';
export type HistoryEventMeta = { editorInstanceId?: string; invocationId: string };
