import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Compass,
  ChartNoAxesCombined,
  Bookmark,
  BookOpen,
  Download,
  Search,
  SlidersHorizontal,
  MapPin,
  ChevronDown,
  ArrowLeft,
  X,
  ExternalLink,
  RefreshCw,
  ScanSearch,
  Check,
} from "lucide-react";
const Research = React.lazy(() => import("./Research.jsx"));
import Atlas from "./Atlas";
import { taxa, leads, sources } from "./catalog";
import {
  rank,
  scan,
  weights,
  factors,
  urlFor,
  exportRows,
  coverage,
} from "./model";
import snapshot from "./counts.json";
import "@fontsource-variable/inter";
import "@fontsource/source-serif-4/600.css";
import "./style.css";
import "./research.css";

const priorities = ["High", "Medium", "Lower"],
  groups = [...new Set(taxa.map((t) => t[0]))];
function Thumb({ i }) {
  return (
    <span
      className="thumb"
      style={{
        backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
      }}
    />
  );
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button className="dismiss" aria-label="Close dialog" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Method() {
  return (
    <>
      <h2>Methodology</h2>
      <h3>Research · automated scan</h3>
      <p>
        The Research tab compares the share of records in 17 orders across 112
        cells. Scores rank reporting gaps against terrain-matched cells. Read
        the weekly report for historical checks and limitations.{" "}
        <a
          href="https://github.com/Nogor-design/terra-incognita/blob/main/docs/RESEARCH.md"
          target="_blank"
          rel="noreferrer"
        >
          Full model
        </a>
      </p>
      <h3>Map · curated leads</h3>
      <p>
        Each pin is a proposed Colorado study area. The 12 starting questions
        are editorial hypotheses. Illustrations are AI-generated field guide
        art. Neither is an occurrence record.
      </p>
      <h3>Priority out of 100</h3>
      <p>
        Six editorial ratings from 0 to 4 contribute up to 85 points. A record
        comparison adds up to 15. This ranks review effort. It cannot estimate
        the chance of a new species.
      </p>
      {factors.map((f, i) => (
        <div className="line" key={f}>
          {f}
          <b>{weights[i]} pts</b>
        </div>
      ))}
      <p>
        High starts at 60, medium at 40. Lower scores are exploratory. These
        thresholds have yet to be validated.
      </p>
      <h3>How record gaps work</h3>
      <p>
        We count georeferenced US records for each named group from 2010 through
        2025 via{" "}
        <a
          href="https://techdocs.gbif.org/en/openapi/v1/occurrence"
          target="_blank"
          rel="noreferrer"
        >
          GBIF
        </a>
        . We exclude flagged geospatial issues. The inner 0.5° square is
        compared with the surrounding part of a 1.5° square, divided by eight to
        approximate equivalent area.
      </p>
      <p>
        With fewer than five surrounding records per equivalent area, no gap
        points are awarded. Otherwise the points equal 15 times the proportional
        shortfall, floored at zero. Habitat, roads, uneven sampling, duplicates
        and differing taxonomic breadth all influence counts. Few records do not
        establish absence or novelty.
      </p>
      <h3>Explore and save</h3>
      <p>
        Pick a map point in Explore to compare coverage. Bookmarks and notes
        stay in this browser. Export CSV includes your notes for the current
        results. Avoid entering sensitive locations.
      </p>
      <p>
        Terrain from Mapzen. United States 3DEP (formerly NED) and global
        GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.
        Rivers from Natural Earth.
      </p>
      <a
        href="https://github.com/Nogor-design/terra-incognita"
        target="_blank"
        rel="noreferrer"
      >
        Source code and research notes ↗
      </a>
    </>
  );
}
function Counts({ lead }) {
  const { inner, gap, expected, date, taxon } = lead;
  return (
    <>
      <h3>GBIF record coverage</h3>
      <p>{taxon} · 2010–2025</p>
      <div className="compare">
        <div>
          <strong>{inner.toLocaleString()}</strong>Inside square
        </div>
        <div>
          <strong>{expected.toFixed(1)}</strong>Nearby average
        </div>
      </div>
      <p>
        {gap === null
          ? "Too few nearby records to assess a gap."
          : gap === 0
            ? "Record density meets or exceeds the nearby average."
            : Math.round(100 * gap) +
              "% fewer records than the nearby average."}{" "}
        Counts reflect reporting and habitat differences.
      </p>
      <div className="links">
        <a target="_blank" rel="noreferrer" href={urlFor(lead, 0.5)}>
          Inner query ↗
        </a>
        <a target="_blank" rel="noreferrer" href={urlFor(lead, 1.5)}>
          Outer query ↗
        </a>
        <span>{date}</span>
      </div>
    </>
  );
}
function Lookup({ lead, done, label }) {
  const [state, change] = useState(""),
    ctrl = useRef();
  useEffect(() => () => ctrl.current?.abort(), []);
  async function run() {
    ctrl.current = new AbortController();
    change("Loading");
    try {
      const data = await scan(lead, ctrl.current.signal);
      done(data);
      change("Done");
    } catch {
      change("Error");
    }
  }
  return (
    <>
      <button disabled={state === "Loading"} className="action" onClick={run}>
        {state === "Done" ? <Check /> : <RefreshCw />}
        {state === "Loading"
          ? "Checking GBIF…"
          : state === "Done"
            ? "Checked · Run again"
            : label}
      </button>
      {state === "Error" && (
        <p role="alert">
          GBIF did not return valid counts. Check your connection and retry.
        </p>
      )}
    </>
  );
}
function App() {
  const researchRef = useRef();
  const [view, setView] = useState(
      location.hash === "#research" ? "Research" : "Map",
    ),
    [selected, select] = useState(""),
    [hover, setHover] = useState(""),
    [modal, setModal] = useState("");
  const [search, setSearch] = useState(""),
    [filters, setFilters] = useState([]),
    [sort, setSort] = useState("Priority"),
    [counts, setCounts] = useState(snapshot);
  const [book, setBook] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem("terra-v1")) || {};
      } catch {
        return {};
      }
    }),
    [warning, warn] = useState(false);
  const [point, setPoint] = useState({ lat: 39.2, lng: -106.4 }),
    [tax, setTax] = useState(0),
    [result, setResult] = useState(null);
  const explore = view === "Explore";
  const pick = useCallback(({ lat, lng }) => {
    setPoint({
      lat: Math.max(36, Math.min(42, +lat.toFixed(2))),
      lng: Math.max(-110.5, Math.min(-100.5, +lng.toFixed(2))),
    });
    setResult(null);
  }, []);
  const custom = {
    ...point,
    taxon: taxa[tax][1],
    key: taxa[tax][2],
    title: taxa[tax][1] + " survey",
    id: "Custom",
    place: point.lat + ", " + point.lng,
    group: taxa[tax][0],
    ...result,
    ...(result ? coverage(result) : {}),
  };
  function write(id, patch) {
    const next = { ...book, [id]: { ...book[id], ...patch } };
    setBook(next);
    try {
      localStorage.setItem("terra-v1", JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  const rows = useMemo(() => leads.map((l) => rank(l, counts[l.id])), [counts]);
  const active = rows.find((l) => l.id === selected);
  const list = useMemo(
    () =>
      explore
        ? []
        : rows
            .filter(
              (l) =>
                (view !== "Saved" || book[l.id]?.saved) &&
                [groups, priorities].every(
                  (opts) =>
                    !opts.some((v) => filters.includes(v)) ||
                    filters.includes(opts === groups ? l.group : l.priority),
                ) &&
                [l.id, l.place, l.title, l.group, l.taxon, l.question]
                  .join(" ")
                  .toLowerCase()
                  .includes(search.trim().toLowerCase()),
            )
            .sort((a, b) =>
              sort === "Name"
                ? a.title.localeCompare(b.title)
                : sort === "Record gap"
                  ? (b.gap ?? -1) - (a.gap ?? -1)
                  : b.score - a.score,
            ),
    [rows, search, sort, filters, view, book],
  );
  function navigate(v) {
    if (v === "Methodology") {
      setModal(v);
      return;
    }
    history.replaceState(
      null,
      "",
      v === "Research" ? "#research" : location.pathname,
    );
    setView(v);
    select("");
    setHover("");
    setSearch("");
    setFilters([]);
  }
  function choose(id) {
    select(id);
    setHover("");
  }
  function star(l) {
    const saved = !!book[l.id]?.saved;
    return (
      <button
        className="star"
        aria-pressed={saved}
        aria-label={(saved ? "Unsave " : "Save ") + l.title}
        onClick={() => {
          write(l.id, { saved: !saved });
          if (saved && view === "Saved" && selected === l.id) select("");
        }}
      >
        <Bookmark size={21} fill={saved ? "currentColor" : "none"} />
      </button>
    );
  }
  const exporting = explore
    ? result
      ? [custom]
      : []
    : active
      ? [active]
      : list;
  function download() {
    const blob = new Blob([exportRows(exporting, book)], {
      type: "text/csv;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "terra-incognita-" + view.toLowerCase() + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <>
      <header>
        <button className="brand" onClick={() => navigate("Map")}>
          <img src="/summit.svg" alt="" />
          Terra Incognita
        </button>
        <nav>
          {[
            ["Map", Compass],
            ["Research", ChartNoAxesCombined],
            ["Explore", ScanSearch],
            ["Saved", Bookmark],
            ["Methodology", BookOpen],
          ].map(([n, I]) => (
            <button
              key={n}
              className={view === n ? "current" : ""}
              onClick={() => navigate(n)}
            >
              <I size={20} />
              {n}
            </button>
          ))}
        </nav>
        <button
          className="export"
          aria-label="Export CSV"
          disabled={view !== "Research" && !exporting.length}
          onClick={
            view === "Research"
              ? () => researchRef.current?.exportCsv()
              : download
          }
        >
          <Download size={18} />
          <span>Export CSV</span>
        </button>
      </header>
      {view === "Research" ? (
        <React.Suspense
          fallback={<main className="body">Loading survey…</main>}
        >
          <Research ref={researchRef} />
        </React.Suspense>
      ) : (
        <main>
          <section className="side">
            {warning && (
              <div role="alert">
                Storage unavailable. Export before closing.
              </div>
            )}
            {explore ? (
              <div className="body">
                <h1>Explore coverage</h1>
                <p>
                  Select a point in the Colorado region or move the study square
                  to compare a taxon with records nearby.
                </p>
                <label>
                  Study group
                  <select
                    value={tax}
                    onChange={(e) => {
                      setTax(+e.target.value);
                      setResult(null);
                    }}
                  >
                    {taxa.map(([g, t], i) => (
                      <option value={i} key={t}>
                        {g} · {t}
                      </option>
                    ))}
                  </select>
                </label>
                <p>
                  Center · {point.lat.toFixed(2)}°, {point.lng.toFixed(2)}°
                </p>
                <div className="shift">
                  {[
                    ["West", 0, -0.25],
                    ["North", 0.25, 0],
                    ["South", -0.25, 0],
                    ["East", 0, 0.25],
                  ].map(([name, a, b]) => (
                    <button
                      key={name}
                      disabled={
                        Math.abs(point.lat + a - 39) > 3 ||
                        Math.abs(point.lng + b + 105.5) > 5
                      }
                      onClick={() =>
                        pick({ lat: point.lat + a, lng: point.lng + b })
                      }
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <Lookup
                  key={[tax, point.lat, point.lng].join(":")}
                  lead={custom}
                  done={setResult}
                  label="Compare GBIF records"
                />
                {result && <Counts lead={custom} />}
                <p>
                  The inner square spans 0.5° and the outer square spans 1.5°.
                  Export the comparison to keep it.
                </p>
              </div>
            ) : active ? (
              <div className="body" key={active.id}>
                <div className="line">
                  <button className="back" onClick={() => select("")}>
                    <ArrowLeft size={17} /> Back to leads
                  </button>
                  {star(active)}
                </div>
                <div className="identity">
                  <Thumb i={active.icon} />
                  <div>
                    <small>
                      {active.id} · {active.group}
                    </small>
                    <h2>{active.title}</h2>
                    {active.place}, CO
                  </div>
                </div>
                <div className="line">
                  <b>
                    <i className={active.priority} />
                    {active.priority} priority
                  </b>
                  <strong>{active.score} / 100</strong>
                </div>
                <details>
                  <summary>View score breakdown</summary>
                  {factors.map((f, i) => (
                    <div key={f} className="line">
                      {f}
                      <b>
                        {(active.values[i] * weights[i]).toFixed(1)} /{" "}
                        {weights[i]}
                      </b>
                    </div>
                  ))}
                  <button
                    className="back"
                    onClick={() => setModal("Methodology")}
                  >
                    How scoring works
                  </button>
                </details>
                <h3>Research question</h3>
                <p>{active.question}</p>
                <p>Map centers represent proposed study areas only.</p>
                <Counts lead={active} />
                <Lookup
                  lead={active}
                  label="Refresh counts"
                  done={(d) => setCounts({ ...counts, [active.id]: d })}
                />
                <h3>Alternative explanation</h3>
                <p>{active.alternative}</p>
                <h3>Next check</h3>
                <p>{active.next}</p>
                <h3>Sources</h3>
                {active.refs.map((r) => (
                  <a
                    className="source"
                    key={r}
                    href={sources[r][1]}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {sources[r][0]} <ExternalLink size={14} />
                  </a>
                ))}
                <h3>Research notes</h3>
                <textarea
                  aria-label="Research notes"
                  placeholder="Add a note for your review…"
                  value={book[active.id]?.notes || ""}
                  onChange={(e) => write(active.id, { notes: e.target.value })}
                />
                <small>Stored in this browser. Included in CSV exports.</small>
              </div>
            ) : (
              <>
                <div className="controls">
                  <h1>
                    {view === "Saved" ? "Saved leads" : "Discovery leads"}
                  </h1>
                  <div className="search">
                    <label>
                      <Search size={19} />
                      <input
                        type="search"
                        aria-label="Search leads"
                        placeholder="Search leads, species, habitats…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </label>
                    <button onClick={() => setModal("Filters")}>
                      <SlidersHorizontal size={17} />
                      Filters{filters.length ? " (" + filters.length + ")" : ""}
                    </button>
                  </div>
                  <div className="line">
                    <span aria-live="polite">
                      {list.length} {list.length === 1 ? "lead" : "leads"}
                    </span>
                    <label>
                      Sort by{" "}
                      <span className="sort">
                        {sort}
                        <ChevronDown size={15} />
                        <select
                          aria-label="Sort by"
                          value={sort}
                          onChange={(e) => setSort(e.target.value)}
                        >
                          <option>Priority</option>
                          <option>Record gap</option>
                          <option>Name</option>
                        </select>
                      </span>
                    </label>
                  </div>
                </div>
                <div className="rows">
                  {!list.length && (
                    <div className="empty">
                      {view === "Saved" &&
                      !Object.values(book).some((b) => b.saved) ? (
                        <>
                          Bookmark a lead to review it here.
                          <button
                            className="back"
                            onClick={() => navigate("Map")}
                          >
                            Browse leads
                          </button>
                        </>
                      ) : (
                        <>
                          No matching leads.
                          <button
                            className="back"
                            onClick={() => navigate(view)}
                          >
                            Clear search and filters
                          </button>
                        </>
                      )}
                    </div>
                  )}
                  {list.map((l) => (
                    <div
                      className={"row " + (hover === l.id ? "over" : "")}
                      key={l.id}
                      onMouseEnter={() => setHover(l.id)}
                      onMouseLeave={() => setHover("")}
                    >
                      <button className="open" onClick={() => choose(l.id)}>
                        <Thumb i={l.icon} />
                        <span>
                          <strong>{l.title}</strong>
                          <span className="place">
                            <MapPin size={15} />
                            {l.place}, CO
                          </span>
                          <span className="meta">
                            <i className={l.priority} />
                            {l.priority} priority
                            <em />
                            {l.group}
                          </span>
                        </span>
                      </button>
                      {star(l)}
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
          <Atlas
            list={list}
            focus={explore ? point : active}
            active={selected}
            choose={choose}
            explore={explore}
            pick={pick}
            hover={hover}
            setHover={setHover}
          />
        </main>
      )}
      {modal && (
        <Modal close={() => setModal("")}>
          {modal === "Filters" ? (
            <>
              <h2>Filter leads</h2>
              {[priorities, groups].map((opts, i) => (
                <div key={i}>
                  <h3>{i ? "Group" : "Priority"}</h3>
                  <div className="choices">
                    {opts.map((v) => (
                      <button
                        key={v}
                        aria-pressed={filters.includes(v)}
                        onClick={() =>
                          setFilters(
                            filters.includes(v)
                              ? filters.filter((x) => x !== v)
                              : [...filters, v],
                          )
                        }
                      >
                        {!i && <i className={v} />}
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="line end">
                <button onClick={() => setFilters([])}>Clear filters</button>
                <button className="action" onClick={() => setModal("")}>
                  Show results ({list.length})
                </button>
              </div>
            </>
          ) : (
            <Method />
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
