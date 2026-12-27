import React, {
  useState,
  useMemo,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  ArrowLeft,
  ChevronRight,
  FileDown,
  Search,
  Download,
} from "lucide-react";
import Atlas from "./Atlas";
import { analyze, groups, evidence } from "./research";
import { gridUrl, dates } from "./grid";
import { repo, summary } from "./summary";
import { serialize } from "./model";
import habitat from "../data/habitat.json";
import observations from "../data/observations.json";

const baseline = analyze(observations, habitat);
const empty = [];
const states = ["Unreviewed", "Investigating", "Promising", "Dismissed"];
const source =
  "https://raw.githubusercontent.com/Nogor-design/terra-incognita/surveys/data/observations.json";
const db = import.meta.env.VITE_SUPABASE_URL;
const token = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
function download(file, text, type = "text/markdown") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function latest(signal) {
  for (const remote of db && token ? [true, false] : [false]) {
    try {
      const res = await fetch(
        remote
          ? db + "/rest/v1/survey_runs?select=payload&order=stamp.desc&limit=1"
          : source,
        {
          headers: remote ? { apikey: token } : {},
          signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
        },
      );
      if (!res.ok) continue;
      const body = await res.json(),
        payload = remote ? body?.[0]?.payload : body;
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(payload.stamp) ||
        payload.stamp < baseline.stamp
      )
        continue;
      return [analyze(payload, habitat), remote ? "Supabase" : "Weekly feed"];
    } catch {
      if (signal.aborted) return;
    }
  }
  return [baseline, "Bundled snapshot"];
}
function Literature({ initial }) {
  const [q, set] = useState(initial),
    [items, update] = useState(),
    ctrl = useRef();
  useEffect(() => () => ctrl.current?.abort(), []);
  async function find(e) {
    e.preventDefault();
    if (!q.trim()) return;
    ctrl.current?.abort();
    const request = (ctrl.current = new AbortController());
    update("Searching Crossref…");
    try {
      const response = await fetch(
        "https://api.crossref.org/works?" +
          new URLSearchParams({
            "query.bibliographic": q.trim(),
            rows: 6,
            select: "title,DOI,published",
          }),
        {
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
        },
      );
      if (!response.ok) throw Error();
      const result = (await response.json()).message.items.filter(
        (x) => x.DOI && x.title?.[0],
      );
      if (!request.signal.aborted)
        update(result.length ? result : "No results for these terms.");
    } catch {
      if (!request.signal.aborted)
        update("Search unavailable. Retry or use the Crossref link below.");
    }
  }
  return (
    <div className="papers">
      <h3>Literature search</h3>
      <form onSubmit={find}>
        <input
          aria-label="Crossref query"
          value={q}
          onChange={(e) => {
            set(e.target.value);
            ctrl.current?.abort();
            update(null);
          }}
          maxLength={180}
        />
        <button
          className="action"
          aria-label="Search Crossref"
          disabled={!q.trim()}
        >
          <Search />
        </button>
      </form>
      <div aria-live="polite">
        {Array.isArray(items)
          ? items.map((x) => (
              <a
                target="_blank"
                rel="noreferrer"
                key={x.DOI}
                href={"https://doi.org/" + encodeURI(x.DOI)}
              >
                {x.title[0].replace(/<[^>]*>/g, "")} ·{" "}
                {x.published?.["date-parts"]?.[0]?.[0] || "DOI"} ↗
              </a>
            ))
          : items}
      </div>
      <small>
        Matches may be unrelated.{" "}
        <a
          target="_blank"
          rel="noreferrer"
          href={"https://search.crossref.org/?q=" + encodeURIComponent(q)}
        >
          Open Crossref ↗
        </a>
      </small>
    </div>
  );
}
function History({ run }) {
  const t = run.test;
  return (
    <>
      <h3>Historical check</h3>
      <p>
        Did records catch up? We ranked 2010–2017 gaps and checked later
        reporting in 2018–2025. Of {t.pool} eligible gaps, these are recoveries
        per {t.k} selections.
      </p>
      {[
        ["Priority score", t.ranked],
        ["Shortfall only", t.gap],
        ["Lowest count", t.sparse],
        ["Random average", t.random],
      ].map(([name, n]) => (
        <div className="testbar" key={name}>
          <span>{name}</span>
          <div>
            <div style={{ width: (n / (t.k || 1)) * 100 + "%" }} />
          </div>
          <b>{+n.toFixed(1)}</b>
        </div>
      ))}
      <p>
        {t.ranked <= t.random
          ? "The score did not outperform the random average."
          : "The score exceeded the random average in this sample."}{" "}
        Recovery requires three later records and at least 75% of the earlier
        peer share. This does not measure species discovery.
      </p>
    </>
  );
}
function Detail({ run, r, c, review, write }) {
  const early = c.periods[0];
  return (
    <>
      <small>
        {r.cell} · {c.region}
      </small>
      <h2>{r.title}</h2>
      <div className="line">
        <em>{r.taxon}</em>
        <strong>{r.score} / 100</strong>
      </div>
      <p>
        Why are {r.taxon} records less common here than in similar terrain?
        Check reporting methods and local habitat before inferring a biological
        difference.
      </p>
      <div className="compare">
        <div>
          <strong>{r.observed}</strong>Observed
        </div>
        <div>
          <strong>{r.expected.toFixed(1)}</strong>Expected
        </div>
        <div>
          <strong>{Math.round(r.gap * 100)}%</strong>Shortfall
        </div>
      </div>
      <p>
        GBIF recorded {r.effort.toLocaleString()} occurrences across the 17
        orders in this cell during 2018–2025. In 2010–2017 this group accounted
        for {early.orders[r.key]} of {early.effort.toLocaleString()}.
      </p>
      <div className="links">
        {dates.map((year) => (
          <a
            key={year}
            target="_blank"
            rel="noreferrer"
            href={gridUrl(c, year)}
          >
            GBIF {year.replace(",", "–")} ↗
          </a>
        ))}
      </div>
      <details>
        <summary>Score and {r.neighbors.length} matched cells</summary>
        {[
          "Record shortfall",
          "Peer support",
          "Terrain similarity",
          "Expected count",
        ].map((f, i) => (
          <div className="line" key={f}>
            {f}
            <b>
              {r.points[i].toFixed(1)} / {[45, 20, 20, 15][i]}
            </b>
          </div>
        ))}
        <p>
          Median elevation {c.elevation} m · relief {c.relief} m.{" "}
          {Math.round(c.purity * 100)}% of samples in {c.region}. Peers share
          this dominant ecoregion. The median peer share sets the expected
          count.
        </p>
        {r.neighbors.map((p) => (
          <div className="line" key={p.cell}>
            <a
              target="_blank"
              rel="noreferrer"
              href={gridUrl(
                run.grid.find((x) => x.cell === p.cell),
                dates[1],
              )}
            >
              {p.cell} ↗
            </a>
            <span>
              {p.observed} of {p.effort}
            </span>
            <span>{Math.round((1 - p.d) * 100)}% similar</span>
          </div>
        ))}
      </details>
      {r.id === "C10-1458" && (
        <a
          href={repo + "/blob/main/reports/high-plains.md"}
          target="_blank"
          rel="noreferrer"
        >
          Read the publisher comparison ↗
        </a>
      )}
      <h3>Investigation</h3>
      <select
        aria-label="Review status"
        value={review.status || states[0]}
        onChange={(e) => write({ status: e.target.value })}
      >
        {states.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      <textarea
        aria-label="Investigation notes"
        placeholder="Record checks, evidence or dismissal reason…"
        value={review.notes || ""}
        onChange={(e) => write({ notes: e.target.value })}
      />
      <small>Stored on this device · Included in exports</small>
      <button
        className="action wide"
        onClick={() =>
          download(r.id + "-" + run.stamp + ".md", evidence(run, r, review))
        }
      >
        <FileDown />
        Download evidence package
      </button>
      <Literature initial={"Colorado " + r.taxon + " biodiversity"} />
    </>
  );
}
export default function Research({ ref }) {
  const [[run, origin], setRun] = useState([baseline, "Checking updates…"]);
  const [mode, change] = useState("Shortlist"),
    [tax, setTax] = useState(""),
    [status, setStatus] = useState(""),
    [id, choose] = useState(""),
    [warn, warning] = useState(false);
  const [reviews, save] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("terra-research-v2")) || {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    const c = new AbortController();
    latest(c.signal).then((x) => {
      if (x && !c.signal.aborted) setRun(x);
    });
    return () => c.abort();
  }, []);
  const rows = useMemo(
    () =>
      run.rows.filter((r) => {
        const state = reviews[r.id]?.status || states[0];
        return (
          (mode !== "Shortlist" || run.short.includes(r.id)) &&
          (!tax || r.taxon === tax) &&
          (status ? state === status : state !== "Dismissed")
        );
      }),
    [run, mode, tax, status, reviews],
  );
  const active = run.rows.find((r) => r.id === id),
    report = mode === "Report" && !active;
  const cell = run.grid.find((c) => c.cell === active?.cell);
  const survey = useMemo(
    () => ({
      cells: run.grid.map((c) => {
        const top = (
          mode === "Report"
            ? run.rows.filter((x) => run.short.includes(x.id))
            : rows
        ).find((r) => r.cell === c.cell);
        return {
          ...c,
          id: top?.id,
          top: top?.score,
          title: top?.title,
          number: run.short.indexOf(top?.id) + 1,
        };
      }),
      peers: active?.neighbors.map((p) => p.cell) || [],
    }),
    [run, rows, active, mode],
  );
  const hidden = mode !== "Report" && rows.length === 0 && !active;
  useImperativeHandle(ref, () => ({
    exportCsv() {
      const data = active
        ? [active]
        : report
          ? run.rows.filter((x) => run.short.includes(x.id))
          : rows;
      const fields = [
        "Run",
        "Candidate",
        "Order",
        "Group",
        "Cell",
        "Region",
        "Latitude",
        "Longitude",
        "Score",
        "Observed",
        "Expected",
        "Shortfall",
        "Support",
        "Peer cells",
        "GBIF",
        "Status",
        "Notes",
      ];
      download(
        "research-" + run.stamp + ".csv",
        serialize([
          fields,
          ...data.map((r) => {
            const c = run.grid.find((x) => x.cell === r.cell);
            return [
              run.stamp,
              r.id,
              r.taxon,
              r.title,
              r.cell,
              c.region,
              c.lat,
              c.lng,
              r.score,
              r.observed,
              r.expected,
              r.gap,
              r.support,
              r.neighbors.map((p) => p.cell).join(" "),
              gridUrl(c, dates[1]),
              reviews[r.id]?.status || states[0],
              reviews[r.id]?.notes,
            ];
          }),
        ]),
        "text/csv",
      );
    },
  }));
  function write(patch) {
    const next = {
      ...reviews,
      [id]: { ...reviews[id], ...patch, stamp: run.stamp },
    };
    save(next);
    try {
      localStorage.setItem("terra-research-v2", JSON.stringify(next));
      warning(false);
    } catch {
      warning(true);
    }
  }
  function tab(v) {
    change(v);
    setTax("");
    setStatus("");
    choose("");
  }
  return (
    <main className="research">
      <section className="side">
        {warn && (
          <div role="alert">Local storage failed. Export your notes.</div>
        )}
        {active ? (
          <div className="body" key={id}>
            <button className="back" onClick={() => choose("")}>
              <ArrowLeft size={16} />
              Back to {mode.toLowerCase()}
            </button>
            <Detail
              run={run}
              r={active}
              c={cell}
              review={reviews[id] || {}}
              write={write}
            />
          </div>
        ) : (
          <>
            <div className="controls">
              <h1>Survey gaps</h1>
              <div className="runstamp">
                {origin} · {run.stamp}
              </div>
              <div className="totals">
                {[
                  [run.grid.length, "Cells"],
                  [run.rows.length, "Gaps"],
                  [run.short.length, "Shortlisted"],
                ].map(([n, label]) => (
                  <div key={label}>
                    <b>{n}</b>
                    {label}
                  </div>
                ))}
              </div>
              <div className="tabs">
                {["Shortlist", "All gaps", "Report"].map((v) => (
                  <button
                    key={v}
                    onClick={() => tab(v)}
                    aria-pressed={mode === v}
                  >
                    {v}
                  </button>
                ))}
              </div>
              {!report && (
                <div className="picker">
                  <select
                    aria-label="Filter order"
                    value={tax}
                    onChange={(e) => setTax(e.target.value)}
                  >
                    <option value="">All orders</option>
                    {groups.map((g) => (
                      <option key={g.key}>{g.taxon}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="">Active reviews</option>
                    {states.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            {report ? (
              <div className="body report">
                <h2>Weekly report</h2>
                <p>
                  Colorado · {run.stamp}. The scan compares 17 orders across six
                  ecoregions. Scores prioritize uneven reporting for review.
                  They cannot estimate the probability of a new species.
                </p>
                <button
                  className="action"
                  onClick={() =>
                    download("weekly-" + run.stamp + ".md", summary(run))
                  }
                >
                  <Download />
                  Download report
                </button>
                <History run={run} />
                <a
                  href={repo + "/blob/main/docs/RESEARCH.md"}
                  target="_blank"
                  rel="noreferrer"
                >
                  Methods and data ↗
                </a>{" "}
                ·{" "}
                <a
                  href={repo + "/commits/surveys/reports/weekly.md"}
                  target="_blank"
                  rel="noreferrer"
                >
                  Archive ↗
                </a>
                <Literature initial="Colorado biodiversity sampling bias" />
              </div>
            ) : (
              <div className="rows" key={mode + status + tax}>
                <div className="listNote">
                  {rows.length} results · Review priority, not discovery odds
                </div>
                {hidden && (
                  <div className="empty">
                    No matching gaps.{" "}
                    <button className="back" onClick={() => tab("All gaps")}>
                      See active gaps
                    </button>
                  </div>
                )}
                {rows.map((r) => (
                  <button
                    key={r.id}
                    className="candidate"
                    onClick={() => choose(r.id)}
                  >
                    <span
                      className="score"
                      style={{
                        "--tone":
                          r.score >= 80
                            ? "#a3361c"
                            : r.score >= 65
                              ? "#905017"
                              : "#616426",
                      }}
                    >
                      {r.score}
                    </span>
                    <span>
                      <strong>{r.title}</strong>
                      <span>
                        {r.cell} ·{" "}
                        {run.grid.find((c) => c.cell === r.cell).region}
                      </span>
                      <small>
                        {r.observed} records · {Math.round(r.gap * 100)}% below
                        expected
                        {reviews[r.id]?.status
                          ? " · " + reviews[r.id].status
                          : ""}
                      </small>
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
      <Atlas
        survey={survey}
        list={empty}
        focus={cell}
        active={cell?.cell}
        choose={choose}
      />
    </main>
  );
}
