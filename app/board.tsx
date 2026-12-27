import { useState, useEffect } from "react";
import {
  Bookmark,
  ChevronRight,
  MapPin,
  MessagesSquare,
  SearchX,
  RefreshCw,
} from "lucide-react";
import type { Listing } from "../shared";
import {
  money,
  quoteLabel,
  relativeTime,
  ServiceMark,
  SaveButton,
} from "./presentation";

interface BoardProps {
  rows: Listing[];
  saved: number[];
  savedOnly: boolean;
  status: "ready" | "loading" | "error";
  open: (row: Listing) => void;
  toggle: (id: number) => void;
  reload: () => void;
  clear: () => void;
}
export function Board({
  rows,
  saved,
  savedOnly,
  status,
  open,
  toggle,
  reload,
  clear,
}: BoardProps) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  if (status === "loading")
    return (
      <div className="board loading" role="status">
        <span className="srOnly">Loading requests</span>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i}>
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  if (status === "error")
    return (
      <div className="board blank" role="alert">
        <h2>Couldn’t load requests</h2>
        <p>Check your connection and try again.</p>
        <button className="secondary" onClick={reload}>
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  if (!rows.length) {
    const emptySaved = savedOnly && !saved.length;
    return (
      <div className="board blank">
        {emptySaved ? <Bookmark size={30} /> : <SearchX size={32} />}
        <h2>{emptySaved ? "No saved requests yet" : "No matching requests"}</h2>
        <p>
          {emptySaved
            ? "Use the bookmark on any request to keep it here."
            : "Try a different city, service or search term."}
        </p>
        <button className="secondary" onClick={clear}>
          {emptySaved ? "Browse requests" : "Clear filters"}
        </button>
      </div>
    );
  }
  return (
    <section className="board" aria-label="Service requests">
      <div className="columns gridRow" aria-hidden="true">
        <span>
          Request <span className="count">({rows.length})</span>
        </span>
        <span>City</span>
        <span>Budget</span>
        <span>Quotes</span>
      </div>
      <ul>
        {rows.map((item) => (
          <li key={item.id} className="gridRow request">
            <div className="summary">
              <ServiceMark category={item.category} />
              <div className="titleBlock">
                <h2>
                  <button className="openRow" onClick={() => open(item)}>
                    <bdi>{item.title}</bdi>
                  </button>
                </h2>
                <div className="subline">
                  {item.category}
                  <span className="dot" />
                  <time dateTime={item.createdAt}>
                    {relativeTime(item.createdAt, now)}
                  </time>
                </div>
              </div>
            </div>
            <div className="location">
              <MapPin size={16} />
              <bdi>{item.city}</bdi>
            </div>
            <strong className="price">{money(item.budget)}</strong>
            <div className={item.quoteCount ? "quotes" : "quotes none"}>
              <MessagesSquare size={17} />
              {quoteLabel(item.quoteCount)}
            </div>
            <div className="actions">
              <SaveButton
                item={item}
                saved={saved.includes(item.id)}
                toggle={() => toggle(item.id)}
              />
              <ChevronRight aria-hidden="true" size={18} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
