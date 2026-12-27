import { useEffect, useState } from "react";
import { cities as uaeCities, type Listing } from "../shared";

const storageKey = "yard:saved:v1";

export function useSaved(notify: (message: string) => void) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(stored)) setIds(stored.filter(Number.isInteger));
    } catch {
      notify(
        "Browser storage is unavailable. Saved requests will only last for this visit.",
      );
    }
  }, [notify]);
  function toggle(id: number) {
    const next = ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
    setIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      notify("Changes to saved requests will only last for this visit.");
    }
  }
  return { ids, toggle };
}

export function useRequests(category: string) {
  const [items, setItems] = useState<Listing[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [cities, setCities] = useState<string[]>(uaeCities);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const params = category ? "?" + new URLSearchParams({ category }) : "";
    async function load() {
      setStatus("loading");
      try {
        const res = await fetch("/api/requests" + params, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load requests");
        const rows: Listing[] = await res.json();
        if (controller.signal.aborted) return;
        setItems(rows);
        if (!category) setCities([...new Set(rows.map((r) => r.city))].sort());
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [category, version]);
  return { items, cities, status, reload: () => setVersion((n) => n + 1) };
}
