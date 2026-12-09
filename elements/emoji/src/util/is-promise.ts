export const isPromise = <T>(p: unknown): p is Promise<T> => !!(p && (p as Promise<T>).then);
