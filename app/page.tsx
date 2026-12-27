"use client";
import { useEffect, useState } from "react";
import {
  ArrowDownWideNarrow,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  LayoutGrid,
  MapPin,
  Plus,
  Search,
  X,
  ClipboardList,
} from "lucide-react";
import { categories, type Listing } from "../shared";
import { useRequests, useSaved } from "./use-board";
import { Board } from "./board";
import { Details, Help, RequestForm } from "./panels";
import { serviceIcons } from "./presentation";

const sorters = {
  "Newest first": (a: Listing, b: Listing) =>
    Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id - a.id,
  "Budget: high to low": (a: Listing, b: Listing) =>
    Number(b.budget) - Number(a.budget),
  "Budget: low to high": (a: Listing, b: Listing) =>
    Number(a.budget) - Number(b.budget),
  "Most quotes": (a: Listing, b: Listing) => b.quoteCount - a.quoteCount,
  "Fewest quotes": (a: Listing, b: Listing) => a.quoteCount - b.quoteCount,
};
type Sort = keyof typeof sorters;
type Panel = "post" | "help" | Listing | null;

export default function Home() {
  const [savedOnly, setSavedOnly] = useState(false);
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("Newest first");
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, notify] = useState("");
  const { items, cities, status, reload } = useRequests(category);
  const { ids, toggle } = useSaved(notify);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const query = search.trim().toLowerCase();
  const rows = items
    .filter(
      (row) =>
        (!savedOnly || ids.includes(row.id)) &&
        (!city || city === row.city) &&
        [row.title, row.category, row.city].some((text) =>
          text.toLowerCase().includes(query),
        ),
    )
    .sort(sorters[sort]);

  function clear() {
    setSearch("");
    setCity("");
    setCategory("");
    setSort("Newest first");
  }
  function navigate(saved: boolean) {
    clear();
    setSavedOnly(saved);
  }
  function close() {
    setPanel(null);
  }
  function post() {
    setPanel("post");
  }
  function posted() {
    close();
    navigate(false);
    reload();
    notify("Request posted successfully.");
    window.scrollTo(0, 0);
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to requests
      </a>
      <header>
        <div className="wrap top">
          <a className="brand" aria-label="Yard home" href="/">
            <span />
            Yard
          </a>
          <nav aria-label="Board views">
            <button
              aria-current={!savedOnly ? "page" : undefined}
              onClick={() => navigate(false)}
            >
              <ClipboardList size={18} />
              Requests
            </button>
            <button
              aria-current={savedOnly ? "page" : undefined}
              onClick={() => navigate(true)}
            >
              <Bookmark size={18} />
              Saved
              {ids.length > 0 && (
                <span className="savedNumber">{ids.length}</span>
              )}
            </button>
          </nav>
          <button
            className="help"
            aria-label="How it works"
            onClick={() => setPanel("help")}
          >
            <CircleHelp size={18} />
            <span>How it works</span>
          </button>
          <button className="primary" onClick={post}>
            <Plus size={19} /> Post a request
          </button>
        </div>
      </header>
      <main className="wrap" id="main">
        <section className="hero" aria-label="Search the board">
          <h1>{savedOnly ? "Saved requests" : "Service requests"}</h1>
          <div className="searchBar" role="search">
            <div className="search">
              <Search size={20} />
              <input
                type="search"
                placeholder="Search requests…"
                aria-label="Search requests"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="iconButton"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <X size={17} />
                </button>
              )}
            </div>
            <div className="city selectWrap">
              <MapPin size={18} />
              <select
                aria-label="Filter by city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
          </div>
        </section>
        <div className="filters">
          <div className="chips" role="group" aria-label="Filter by category">
            {(["", ...categories] as const).map((c) => {
              const Icon = c ? serviceIcons[c] : LayoutGrid;
              return (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  <Icon size={16} />
                  {c || "All categories"}
                </button>
              );
            })}
          </div>
          <div className="selectWrap mobileCategory">
            <LayoutGrid size={17} />
            <select
              value={category}
              aria-label="Filter by category"
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
          <div className="selectWrap sort">
            <ArrowDownWideNarrow size={17} />
            <select
              aria-label="Sort requests"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
            >
              {Object.keys(sorters).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>
        <span role="status" className="srOnly">
          {status === "ready" && rows.length + " requests"}
        </span>
        <Board
          {...{ rows, status, toggle, savedOnly, reload }}
          saved={ids}
          open={setPanel}
          clear={() => {
            if (savedOnly && !ids.length) navigate(false);
            else clear();
          }}
        />
        <footer>
          Yard <span className="dot" /> UAE service board{" "}
          <span className="dot" /> Sample data
        </footer>
      </main>
      {panel === "post" ? (
        <RequestForm close={close} posted={posted} />
      ) : panel === "help" ? (
        <Help close={close} post={post} />
      ) : panel ? (
        <Details
          item={panel}
          saved={ids.includes(panel.id)}
          toggle={() => toggle(panel.id)}
          close={close}
        />
      ) : null}
      {notice && (
        <div role="status" className="notice">
          <CheckCircle2 size={20} />
          {notice}
          <button
            className="iconButton"
            aria-label="Dismiss"
            onClick={() => notify("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
