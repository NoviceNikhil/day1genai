import { useEffect, useMemo, useRef, useState } from "react";
import { useDebounce } from "../hooks/Usedebounce";

const sampleItems = [
  "React",
  "React Router",
  "Redux Toolkit",
  "Vite",
  "JavaScript",
  "TypeScript",
  "Custom Hooks",
  "Debounce",
  "Throttle",
  "useEffect",
  "useMemo",
  "Search UI",
];

const delayPresets = ["-1000", "-1", "0", "1", "250", "1000", "2000", "", "abc"];
const valuePresets = ["", " ", "React", "react", "use", "very fast typing test"];

function getDelayValue(delayInput) {
  if (delayInput.trim() === "") {
    return 0;
  }

  return Number(delayInput);
}

function formatValue(value) {
  if (value === "") {
    return "(empty string)";
  }

  if (value.trim() === "") {
    return "(whitespace)";
  }

  return value;
}

function getDelayError(delayInput, delay) {
  if (delayInput.trim() === "") {
    return "Empty delay input is parsed as 0ms for this test UI.";
  }

  if (Number.isNaN(delay)) {
    return "Invalid delay: this becomes NaN, and setTimeout schedules it like 0ms.";
  }

  if (delay < 0) {
    return "Negative delay: setTimeout does not throw. It schedules the callback like 0ms.";
  }

  return "";
}

function DebouncePlayground() {
  const [searchTerm, setSearchTerm] = useState("");
  const [delayInput, setDelayInput] = useState("600");
  const [rawChanges, setRawChanges] = useState(0);
  const [delayChanges, setDelayChanges] = useState(0);
  const [debouncedChanges, setDebouncedChanges] = useState(0);
  const [events, setEvents] = useState([]);
  const [rerenders, setRerenders] = useState(0);
  const firstDebouncedRender = useRef(true);

  const delay = getDelayValue(delayInput);
  const debouncedSearchTerm = useDebounce(searchTerm, delay);
  const isWaiting = searchTerm !== debouncedSearchTerm;
  const delayLabel = Number.isNaN(delay) ? "NaN" : `${delay}ms`;
  const delayError = getDelayError(delayInput, delay);
  const timerNote =
    Number.isNaN(delay) || delay < 0
      ? "Browsers schedule this like a 0ms timeout."
      : `Updates after ${delay}ms of no changes.`;

  const filteredItems = useMemo(() => {
    const normalizedTerm = debouncedSearchTerm.trim().toLowerCase();

    if (!normalizedTerm) {
      return sampleItems;
    }

    return sampleItems.filter((item) =>
      item.toLowerCase().includes(normalizedTerm),
    );
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (firstDebouncedRender.current) {
      firstDebouncedRender.current = false;
      return;
    }

    setDebouncedChanges((count) => count + 1);
    setEvents((currentEvents) => [
      {
        id: crypto.randomUUID(),
        delay: delayLabel,
        value: formatValue(debouncedSearchTerm),
        time: new Date().toLocaleTimeString(),
      },
      ...currentEvents.slice(0, 4),
    ]);
  }, [debouncedSearchTerm, delayLabel]);

  function handleSearchChange(event) {
    setSearchTerm(event.target.value);
    setRawChanges((count) => count + 1);
  }

  function handleClear() {
    setSearchTerm("");
    setRawChanges((count) => count + 1);
  }

  function applyValuePreset(value) {
    setSearchTerm(value);
    setRawChanges((count) => count + 1);
  }

  function handleDelayChange(event) {
    setDelayInput(event.target.value);
    setDelayChanges((count) => count + 1);
  }

  function applyDelayPreset(value) {
    setDelayInput(value);
    setDelayChanges((count) => count + 1);
  }

  return (
    <main className="playground">
      <section className="playground-header">
        <div>
          <p className="eyebrow">Custom hook playground</p>
          <h1>useDebounce tester</h1>
        </div>
        <button type="button" className="secondary-button" onClick={handleClear}>
          Clear
        </button>
      </section>

      <section className="control-panel" aria-label="Debounce controls">
        <div className="control-group">
          <label className="field">
            <span>Hook input: value</span>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Try typing React quickly"
            />
          </label>
          <div className="preset-row" aria-label="Value presets">
            {valuePresets.map((value) => (
              <button
                type="button"
                key={`value-${value}`}
                onClick={() => applyValuePreset(value)}
              >
                {formatValue(value)}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label className="field">
            <span>Hook input: delay</span>
            <input
              type="text"
              inputMode="decimal"
              value={delayInput}
              onChange={handleDelayChange}
              placeholder="-1000, 0, 500, abc"
              aria-invalid={delayError ? "true" : "false"}
              aria-describedby="delay-error"
            />
          </label>
          {delayError ? (
            <p className="field-error" id="delay-error" role="alert">
              {delayError}
            </p>
          ) : null}
          <div className="preset-row" aria-label="Delay presets">
            {delayPresets.map((value) => (
              <button
                type="button"
                key={`delay-${value}`}
                onClick={() => applyDelayPreset(value)}
              >
                {value === "" ? "(empty)" : value}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="value-grid" aria-label="Debounce values">
        <div className="value-card">
          <span>Passed value</span>
          <strong>{formatValue(searchTerm)}</strong>
          <small>{rawChanges} input change(s)</small>
        </div>
        <div className="value-card">
          <span>Passed delay</span>
          <strong>{delayLabel}</strong>
          <small>{delayError || `${delayChanges} delay change(s)`}</small>
        </div>
        <div className="value-card">
          <span>Debounced value</span>
          <strong>{formatValue(debouncedSearchTerm)}</strong>
          <small>{debouncedChanges} debounced update(s)</small>
        </div>
        <div className="value-card">
          <span>Status</span>
          <strong>{isWaiting ? "Waiting..." : "Synced"}</strong>
          <small>{timerNote}</small>
        </div>
        <div className="value-card">
          <span>Unrelated render test</span>
          <strong>{rerenders}</strong>
          <button
            type="button"
            className="inline-button"
            onClick={() => setRerenders((count) => count + 1)}
          >
            Re-render
          </button>
        </div>
        <div className="value-card">
          <span>Dependency pair</span>
          <strong>
            value + delay
          </strong>
          <small>Only these two inputs are passed to your hook.</small>
        </div>
      </section>

      <section className="results-layout">
        <div className="results-panel">
          <h2>Filtered results</h2>
          <ul className="result-list">
            {filteredItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="results-panel">
          <h2>Debounced update log</h2>
          {events.length > 0 ? (
            <ul className="event-list">
              {events.map((event) => (
                <li key={event.id}>
                  <span>
                    {event.value}
                    <small>{event.delay}</small>
                  </span>
                  <time>{event.time}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">Start typing to see debounced updates.</p>
          )}
        </div>
      </section>
    </main>
  );
}

export default DebouncePlayground;
