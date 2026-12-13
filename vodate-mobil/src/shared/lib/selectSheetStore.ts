/** A row of a select sheet. */
export interface SelectOption {
  id: number;
  name: string;
}

/**
 * What a `SelectSheetField` asks the `/select-sheet` route to show. Kept here
 * because a route param can't carry the `onChange` callback.
 */
export interface SelectSheetRequest {
  title: string;
  items: readonly SelectOption[];
  isLoading: boolean;
  searchable: boolean;
  value: number | null;
  onChange: (id: number) => void;
}

const requests = new Map<string, SelectSheetRequest>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const setSelectSheetRequest = (
  id: string,
  request: SelectSheetRequest,
) => {
  requests.set(id, request);
  notify();
};

export const removeSelectSheetRequest = (id: string) => {
  if (requests.delete(id)) notify();
};

export const getSelectSheetRequest = (id: string) => requests.get(id);

export const subscribeSelectSheetRequests = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
