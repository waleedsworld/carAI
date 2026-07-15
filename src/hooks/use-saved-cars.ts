import { useCallback, useEffect, useState } from "react";

// Saved Cars (wishlist) is persisted client-side in localStorage so shoppers can
// keep a shortlist of listings without needing an account. The store holds an
// ordered list of listing ids (most-recently saved first).
const STORAGE_KEY = "carai.savedListings";

// Same-tab updates don't trigger the native `storage` event, so we broadcast a
// custom event that every mounted hook listens to. This keeps the heart buttons,
// the navbar counter and the Saved Cars page in sync the instant a car is saved.
const CHANGE_EVENT = "carai:saved-cars-changed";

const readStore = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Guard against corrupted data: only keep an array of unique string ids.
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
};

const writeStore = (ids: string[]) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    // Notify other hooks living in the same tab.
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch (error) {
    console.error("Failed to persist saved cars:", error);
  }
};

/**
 * Hook that exposes the shopper's saved-car shortlist and helpers to mutate it.
 * State stays in sync across components, browser tabs and page reloads.
 */
export function useSavedCars() {
  const [savedIds, setSavedIds] = useState<string[]>(readStore);

  // Keep local state aligned with the store when it changes elsewhere: either in
  // another tab (`storage`) or another component in this tab (`CHANGE_EVENT`).
  useEffect(() => {
    const sync = () => setSavedIds(readStore());
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds],
  );

  const save = useCallback((id: string) => {
    if (!id) return;
    const next = [id, ...readStore().filter((existing) => existing !== id)];
    writeStore(next);
    setSavedIds(next);
  }, []);

  const remove = useCallback((id: string) => {
    const next = readStore().filter((existing) => existing !== id);
    writeStore(next);
    setSavedIds(next);
  }, []);

  // Returns the resulting saved state so callers can, for example, show a toast.
  const toggleSave = useCallback((id: string): boolean => {
    const nowSaved = !readStore().includes(id);
    if (nowSaved) {
      save(id);
    } else {
      remove(id);
    }
    return nowSaved;
  }, [save, remove]);

  const clear = useCallback(() => {
    writeStore([]);
    setSavedIds([]);
  }, []);

  return {
    savedIds,
    count: savedIds.length,
    isSaved,
    save,
    remove,
    toggleSave,
    clear,
  };
}
