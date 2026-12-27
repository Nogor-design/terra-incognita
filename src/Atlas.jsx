import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Layers,
  ChevronDown,
  Plus,
  Minus,
  LocateFixed,
  Rat,
  Snail,
  Bug,
  Leaf,
} from "lucide-react";
const cities = [
  [39.74, -104.99, "Denver"],
  [40.58, -105.08, "Fort Collins"],
  [38.83, -104.82, "Colorado Springs"],
  [38.26, -104.61, "Pueblo"],
  [37.28, -107.88, "Durango"],
  [39.06, -108.55, "Grand Junction"],
  [38.48, -107.88, "Montrose"],
  [39.64, -106.38, "Vail"],
  [39.19, -106.82, "Aspen"],
  [40.48, -106.83, "Steamboat Springs"],
  [40.42, -104.71, "Greeley"],
  [40.02, -105.27, "Boulder"],
  [38.54, -106.93, "Gunnison"],
  [37.47, -105.87, "Alamosa"],
  [39.55, -107.32, "Glenwood Springs"],
  [37.17, -104.5, "Trinidad"],
  [38.08, -102.62, "Lamar"],
  [40.62, -103.21, "Sterling"],
];
const area = [
  [37, -109.05],
  [41, -102.05],
];
const glyphs = [Rat, null, Bug, null, Snail, null, null, Leaf, Bug];
function Symbol({ i }) {
  const Icon = glyphs[i];
  if (Icon) return <Icon size={24} strokeWidth={2.1} />;
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      {i === 1 ? (
        <path d="M12 3C5 3 1 9 1 12Q1 14 4 14H20Q23 14 23 12C23 9 19 3 12 3M10 15 8 21Q12 23 16 21L14 15Z" />
      ) : i === 6 ? (
        <path d="M1 5Q4 6 6 3Q6 8 10 9L10 6L12 8L14 6V9Q18 8 18 3Q20 6 23 5Q19 11 21 15Q17 14 16 18Q13 17 12 22Q11 17 8 18Q7 14 3 15Q5 11 1 5" />
      ) : i === 5 ? (
        <path
          fillRule="evenodd"
          d="M5 8A3 3 0 0 1 10 5H14A3 3 0 0 1 19 8Q24 14 17 17L21 20H15L13 18H11L9 20H3L7 17Q0 14 5 8M7 7a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0M14 7a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0"
        />
      ) : (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <ellipse cx="12" cy="14" rx="4" ry="6" />
          <path
            fill="none"
            d="M10 10 4 7 2 3M14 10 20 7 22 3M10 13 5 11 2 12M14 13 19 11 22 12M9 15 4 16 2 19M15 15 20 16 22 19M10 17 7 21M14 17 17 21"
          />
        </g>
      )}
    </svg>
  );
}
function fit(m) {
  const size = m.getSize();
  const min = Math.max(Math.log2(size.x / 2048), Math.log2(size.y / 1792)) + 8;
  m.setMinZoom(Math.ceil(min * 10) / 10);
  if (m.getContainer().classList.contains("survey-map")) {
    m.fitBounds(area, {
      paddingTopLeft: [18, 44],
      paddingBottomRight: [42, 38],
      animate: false,
    });
    return;
  }
  m.setView(
    [38.99, -105.92],
    Math.max(
      m.getMinZoom(),
      m.getBoundsZoom(
        [
          [37.1, -108.8],
          [40.95, -103.25],
        ],
        false,
        [70, 116],
      ),
    ),
    { animate: false },
  );
}
export default function Atlas({
  list,
  focus,
  active,
  choose,
  explore,
  pick,
  hover,
  setHover,
  survey,
}) {
  const container = useRef(),
    map = useRef(),
    [layer, setLayer] = useState("Terrain"),
    [targets, setTargets] = useState([]);
  useEffect(() => {
    const m = (map.current = L.map(container.current, {
      attributionControl: false,
      zoomControl: false,
      zoomSnap: 0.1,
      zoomDelta: 0.5,
      maxZoom: 11,
      maxBoundsViscosity: 1,
      zoomAnimation: false,
    }));
    const extent = L.latLngBounds(
      m.unproject([49 * 256, 101 * 256], 8),
      m.unproject([57 * 256, 94 * 256], 8),
    );
    L.imageOverlay("/relief.webp", extent, { className: "relief" }).addTo(m);
    m.setMaxBounds(extent);
    fit(m);
    const resize = new ResizeObserver(() => {
      m.invalidateSize();
      fit(m);
    });
    resize.observe(container.current);
    L.rectangle(area, {
      color: "#685d42",
      weight: 1.5,
      dashArray: "6 4",
      opacity: 0.68,
      fill: false,
      interactive: false,
    }).addTo(m);
    const ctrl = new AbortController();
    fetch("/rivers.json", { signal: ctrl.signal })
      .then((r) => r.json())
      .then((lines) =>
        L.polyline(lines, {
          weight: 1.4,
          opacity: 0.8,
          color: "#4699b2",
          interactive: false,
        }).addTo(m),
      )
      .catch(() => {});
    for (const [idx, [lat, lng, city]] of cities.entries())
      L.marker([lat, lng], {
        icon: L.divIcon({
          className: "city " + (idx > 8 ? "minor" : idx > 2 ? "town" : ""),
          iconSize: [1, 1],
          html: "<span>" + city + "</span>",
        }),
        interactive: false,
        keyboard: false,
        zIndexOffset: -1000,
      }).addTo(m);
    L.marker([39.36, -105.88], {
      icon: L.divIcon({
        className: "state",
        html: "<span>COLORADO</span>",
        iconSize: [1, 1],
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: -1100,
    }).addTo(m);
    const label = () => {
      container.current.classList.toggle("closeup", m.getZoom() >= 7.95);
      container.current.classList.toggle("far", m.getZoom() < 7.05);
    };
    label();
    m.on("zoomend", label);
    L.control.scale({ maxWidth: 110, position: "bottomright" }).addTo(m);
    return () => {
      resize.disconnect();
      ctrl.abort();
      m.remove();
    };
  }, []);
  useEffect(() => {
    const m = map.current,
      group = L.layerGroup().addTo(m);
    const nodes = list.map((l) => {
      const node = document.createElement("div");
      L.marker([l.lat, l.lng], {
        icon: L.divIcon({
          html: node,
          className: "pin-host",
          iconSize: [42, 42],
        }),
        keyboard: false,
        interactive: false,
        zIndexOffset: l.id === active ? 100 : 0,
      }).addTo(group);
      return { node, l };
    });
    setTargets(nodes);
    return () => group.remove();
  }, [list, active]);
  useEffect(() => {
    const m = map.current;
    if (!explore) return;
    const onClick = (e) => pick(e.latlng);
    m.on("click", onClick);
    return () => {
      m.off("click", onClick);
    };
  }, [explore, pick]);
  useEffect(() => {
    const m = map.current;
    if (!focus) {
      fit(m);
      return;
    }
    const group = L.layerGroup().addTo(m);
    const { lat, lng } = focus;
    if (survey) {
      m.panInside([lat, lng], { padding: [60, 55] });
      return;
    }

    for (const d of [0.75, 0.25])
      L.rectangle(
        [
          [lat - d, lng - d],
          [lat + d, lng + d],
        ],
        {
          interactive: false,
          weight: 2,
          color: "#184a40",
          dashArray: d > 0.3 ? "6 5" : null,
          fillOpacity: d > 0.3 ? 0.03 : 0.17,
        },
      ).addTo(group);
    m.panInside([lat, lng], { padding: [80, 90] });
    return () => group.remove();
  }, [focus?.lat, focus?.lng]);
  useEffect(() => {
    if (!survey) return;
    const m = map.current,
      shapes = L.layerGroup().addTo(m);
    for (const cell of survey.cells) {
      const { lat, lng, top, number, id } = cell;
      const selected = active === cell.cell,
        peer = survey.peers.includes(cell.cell);
      const fillColor =
        top >= 80
          ? "#a3361c"
          : top >= 65
            ? "#e38b31"
            : top
              ? "#f0d484"
              : "#fcf8f0";
      const box = L.rectangle(
        [
          [lat - 0.25, lng - 0.25],
          [lat + 0.25, lng + 0.25],
        ],
        {
          weight: selected ? 4 : peer ? 3 : 1,
          color: selected ? "#04261b" : peer ? "#135952" : "#645c4b",
          opacity: selected || peer ? 1 : 0.48,
          fillColor: peer ? "#228e83" : fillColor,
          fillOpacity: top || peer ? 0.62 : 0.2,
          interactive: !!id,
        },
      ).addTo(shapes);
      if (id) {
        box.bindTooltip(cell.cell + " · " + cell.title + " · " + top, {
          direction: "top",
          sticky: true,
        });
        box.on("click", () => choose(id));
      }
      if (number)
        L.marker([lat, lng], {
          icon: L.divIcon({
            className: "rank-dot",
            html: String(number),
            iconSize: [23, 23],
          }),
          interactive: false,
          keyboard: false,
        }).addTo(shapes);
      if (selected || peer) box.bringToFront();
    }
    return () => shapes.remove();
  }, [survey, active, choose]);
  return (
    <div
      className={
        "atlas " +
        (explore ? "picking " : "") +
        (layer === "Shaded relief" ? "mono" : "")
      }
    >
      <div
        ref={container}
        className={survey ? "map survey-map" : "map"}
        role="region"
        aria-label="Colorado research areas"
      />
      {targets.map(({ l, node }) =>
        createPortal(
          <button
            className={
              "pin " +
              l.priority +
              (hover === l.id || active === l.id ? " lit" : "")
            }
            aria-label={"Open " + l.title}
            onMouseEnter={() => setHover(l.id)}
            onMouseLeave={() => setHover("")}
            onClick={(e) => {
              e.stopPropagation();
              choose(l.id);
            }}
          >
            <Symbol i={l.icon} />
            <span>
              {l.title} · {l.score}
            </span>
          </button>,
          node,
          l.id,
        ),
      )}
      <label className="layer float">
        <Layers size={19} />
        {layer}
        <ChevronDown size={16} />
        <select
          aria-label="Map layer"
          value={layer}
          onChange={(e) => setLayer(e.target.value)}
        >
          <option>Terrain</option>
          <option>Shaded relief</option>
        </select>
      </label>
      <div className="tools">
        <div className="north float">
          N
          <svg width="20" height="23" viewBox="0 0 20 23">
            <path fill="currentColor" d="M10 0 18 22 10 16 2 22Z" />
          </svg>
        </div>
        <div className="float">
          <button aria-label="Zoom in" onClick={() => map.current.zoomIn(0.5)}>
            <Plus />
          </button>
          <button
            aria-label="Zoom out"
            onClick={() => map.current.zoomOut(0.5)}
          >
            <Minus />
          </button>
        </div>
        <button
          className="float"
          title="Reset map"
          aria-label="Reset map"
          onClick={() => fit(map.current)}
        >
          <LocateFixed size={20} />
        </button>
      </div>
      {survey && (
        <div className="heat-key float">
          <strong>
            {active ? "Matched terrain" : "Highest visible score"}
          </strong>
          {active ? (
            <>
              <span>
                <i style={{ background: "#102a20" }} />
                Target outline
              </span>
              <span>
                <i style={{ background: "#228e83" }} />
                Peers
              </span>
            </>
          ) : (
            <>
              <span>
                <i style={{ background: "#f0d484" }} />
                1–64
              </span>
              <span>
                <i style={{ background: "#e38b31" }} />
                65–79
              </span>
              <span>
                <i style={{ background: "#a3361c" }} />
                80+
              </span>
            </>
          )}
        </div>
      )}
      {!explore && !survey && (
        <div className="legend float">
          <strong>Priority key</strong>
          {["High", "Medium", "Lower"].map((p, i) => (
            <div key={p}>
              <i className={p} />
              {p} priority
              <span>
                {" "}
                — {["review first", "compare evidence", "exploratory"][i]}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="credits">
        <a
          href="https://registry.opendata.aws/terrain-tiles/"
          target="_blank"
          rel="noreferrer"
        >
          Mapzen · USGS
        </a>{" "}
        ·{" "}
        <a
          href="https://www.naturalearthdata.com/"
          target="_blank"
          rel="noreferrer"
        >
          Natural Earth
        </a>{" "}
        ·{" "}
        <a href="https://leafletjs.com/" target="_blank" rel="noreferrer">
          Leaflet
        </a>
      </div>
    </div>
  );
}
