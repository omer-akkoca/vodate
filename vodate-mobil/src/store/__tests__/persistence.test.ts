import type { RootState } from "../rootReducer";
import {
  loadPersistedState,
  startPersistence,
  type PersistStorage,
} from "../persistence";

jest.mock("@src/core/storage/mmkv", () => ({ appStorage: {} }));
jest.mock("@src/features/home", () => ({ parseMatchFilters: jest.fn() }));
jest.mock("@src/features/notifications", () => ({
  parsePushPromptState: jest.fn(),
}));
jest.mock("@src/features/onboarding", () => ({
  parseOnboardingState: jest.fn(),
}));
jest.mock("@src/features/profile", () => ({ parseThemeState: jest.fn() }));

type Filters = RootState["matchFilters"];

const validFilters: Filters = {
  thresholds: { iliski: 80 },
  genders: ["female"],
  minAge: 20,
  maxAge: 30,
};

const parse = (raw: unknown): Filters | null =>
  typeof raw === "object" && raw !== null && "genders" in raw
    ? (raw as Filters)
    : null;

const slices = { matchFilters: { key: "filters", parse } };

const fakeStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  const storage: PersistStorage = {
    getString: (key) => data.get(key),
    set: jest.fn((key: string, value: string) => {
      data.set(key, value);
    }),
  };
  return { storage, data };
};

describe("loadPersistedState", () => {
  it("returns stored slices that pass validation", () => {
    const { storage } = fakeStorage({ filters: JSON.stringify(validFilters) });
    expect(loadPersistedState(storage, slices)).toEqual({
      matchFilters: validFilters,
    });
  });

  it("skips missing, invalid and unreadable entries", () => {
    expect(loadPersistedState(fakeStorage().storage, slices)).toEqual({});
    expect(
      loadPersistedState(fakeStorage({ filters: '{"x":1}' }).storage, slices),
    ).toEqual({});
    expect(
      loadPersistedState(fakeStorage({ filters: "{not json" }).storage, slices),
    ).toEqual({});
  });
});

describe("startPersistence", () => {
  const createStore = (initial: Filters) => {
    let state = { matchFilters: initial } as RootState;
    const listeners = new Set<() => void>();
    return {
      getState: () => state,
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      set: (next: Partial<RootState>) => {
        state = { ...state, ...next };
        listeners.forEach((listener) => listener());
      },
    };
  };

  it("writes a slice only when it changes", () => {
    const { storage, data } = fakeStorage();
    const store = createStore(validFilters);
    const stop = startPersistence(store, storage, slices);

    store.set({}); // other slices changed; matchFilters is the same object
    expect(storage.set).not.toHaveBeenCalled();

    const next = { ...validFilters, minAge: 25 };
    store.set({ matchFilters: next });
    expect(storage.set).toHaveBeenCalledTimes(1);
    expect(JSON.parse(data.get("filters") ?? "")).toEqual(next);

    stop();
    store.set({ matchFilters: { ...next, minAge: 26 } });
    expect(storage.set).toHaveBeenCalledTimes(1);
  });
});
