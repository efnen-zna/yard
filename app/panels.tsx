import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  X,
  Check,
  MapPin,
  ChevronDown,
  LoaderCircle,
  ArrowRight,
  Bookmark,
  MessagesSquare,
  Plus,
} from "lucide-react";
import {
  categories,
  cities,
  requestSchema,
  fieldErrors,
  type Listing,
  type FieldErrors,
} from "../shared";
import {
  money,
  postedDate,
  quoteLabel,
  SaveButton,
  ServiceMark,
} from "./presentation";

export function Panel({
  title,
  children,
  close,
  locked = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  locked?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    // Close before React removes the element so the browser restores keyboard focus.
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !locked) close();
      }}
    >
      <div className="panelBody">
        <div className="panelHead">
          <h2 id="panel-title">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            className="iconButton"
            disabled={locked}
            onClick={close}
          >
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function RequestForm({
  posted,
  close,
}: {
  posted: () => void;
  close: () => void;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  function invalid(fields: FieldErrors) {
    setErrors(fields);
    const first = Object.keys(fields)[0];
    const input = form.current?.elements.namedItem(first);
    if (input instanceof HTMLElement) input.focus();
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setProblem("");
    const input = requestSchema.safeParse(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    if (!input.success) {
      invalid(fieldErrors(input.error));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.data),
      });
      if (!res.ok) {
        const data = await res.json();
        if (data.fields && Object.keys(data.fields).length)
          invalid(data.fields);
        else setProblem(data.error || "Please try again.");
        return;
      }
      posted();
    } catch {
      setProblem(
        "We could not confirm the post. Check the board before trying again.",
      );
    } finally {
      setBusy(false);
    }
  }
  function props(name: keyof FieldErrors) {
    return {
      name,
      id: name,
      required: true,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? name + "-error" : undefined,
      onChange: () => {
        if (errors[name]) setErrors({ ...errors, [name]: undefined });
      },
    };
  }
  function message(name: keyof FieldErrors) {
    return (
      errors[name] && (
        <span className="error" id={name + "-error"}>
          {errors[name]}
        </span>
      )
    );
  }
  return (
    <Panel title="Post a request" close={close} locked={busy}>
      <p className="intro">All fields are required. Use sample details only.</p>
      <form ref={form} noValidate onSubmit={submit}>
        <div className="field">
          <label htmlFor="title">Request title</label>
          <input
            {...props("title")}
            placeholder="e.g. Service two split AC units"
            maxLength={100}
            dir="auto"
          />
          {message("title")}
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <div className="selectWrap">
            <select {...props("category")} defaultValue="">
              <option disabled value="">
                Choose a service
              </option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <ChevronDown size={17} />
          </div>
          {message("category")}
        </div>
        <div className="field">
          <label htmlFor="city">City</label>
          <div className="affix">
            <MapPin size={18} />
            <input
              {...props("city")}
              placeholder="e.g. Dubai"
              list="uae"
              autoComplete="off"
              maxLength={60}
              dir="auto"
            />
          </div>
          <datalist id="uae">
            {cities.map((c) => (
              <option value={c} key={c} />
            ))}
          </datalist>
          {message("city")}
        </div>
        <div className="field">
          <label htmlFor="budget">Budget</label>
          <div className="affix">
            <span>AED</span>
            <input
              {...props("budget")}
              inputMode="decimal"
              placeholder="0.00"
            />
          </div>
          {message("budget")}
        </div>
        {problem && (
          <p role="alert" className="error">
            {problem}
          </p>
        )}
        <div className="formActions">
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={close}
          >
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? (
              <>
                Posting… <LoaderCircle className="spin" />
              </>
            ) : (
              <>
                Post request <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>
    </Panel>
  );
}

export function Details({
  item,
  close,
  saved,
  toggle,
}: {
  item: Listing;
  close: () => void;
  saved: boolean;
  toggle: () => void;
}) {
  return (
    <Panel title="Request details" close={close}>
      <div className="detailTop">
        <ServiceMark category={item.category} />
        <div>
          {item.category}
          <small>Posted {postedDate(item.createdAt)}</small>
        </div>
        <SaveButton expanded item={item} saved={saved} toggle={toggle} />
      </div>
      <h3 className="detailTitle" dir="auto">
        {item.title}
      </h3>
      <div className="detailMeta">
        <span>
          <MapPin size={17} />
          <bdi>{item.city}</bdi>
        </span>
        <span>
          Budget <strong>{money(item.budget)}</strong>
        </span>
      </div>
      <div className="offers">
        <h3>{quoteLabel(item.quoteCount)}</h3>
        {item.quoteCount === 0 ? (
          <p>This request hasn’t received any quotes yet.</p>
        ) : (
          <>
            <p>Lowest price first. All amounts are in AED.</p>
            <ol>
              {item.amounts.map((amount, index) => {
                const delta =
                  Math.round(Number(amount) * 100) -
                  Math.round(Number(item.budget) * 100);
                return (
                  <li key={index}>
                    <strong>{money(amount)}</strong>
                    <span className={delta > 0 ? "over" : "under"}>
                      {delta <= 0 && <Check size={15} />}
                      {delta === 0
                        ? "On budget"
                        : money(Math.abs(delta) / 100) +
                          (delta > 0 ? " over" : " under") +
                          " budget"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </Panel>
  );
}

export function Help({ close, post }: { close: () => void; post: () => void }) {
  return (
    <Panel title="How it works" close={close}>
      <div className="guide">
        <div>
          <Plus />
          <p>
            <strong>Post a service request</strong>Enter a title, category, city
            and budget in AED. Your request appears at the top of the board.
          </p>
        </div>
        <div>
          <MessagesSquare />
          <p>
            <strong>Compare quotes</strong>Open a request to see quoted prices
            and how they compare with the budget.
          </p>
        </div>
        <div>
          <Bookmark />
          <p>
            <strong>Save for later</strong>Use the bookmark on a request to save
            it in this browser. Open Saved to find it again.
          </p>
        </div>
      </div>
      <p className="note">
        This demo uses sample data. New requests start with zero quotes. No
        provider is contacted.
      </p>
      <button className="primary" onClick={post}>
        <Plus size={18} />
        Post a request
      </button>
    </Panel>
  );
}
