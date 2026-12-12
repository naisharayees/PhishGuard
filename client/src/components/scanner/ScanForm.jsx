import { Link2, ScanLine, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
export default function ScanForm() {
  const [busy, set] = useState(false),
    go = useNavigate();
  async function submit(e) {
    e.preventDefault();
    set(true);
    try {
      const r = await api.post("/scan", { url: e.target.url.value.trim() });
      go("/report/" + r._id);
    } catch {
      set(false);
    }
  }
  return (
    <form onSubmit={submit} className="panel stack">
      <h2>Scan a URL</h2>
      <div className="bar">
        <div className="flex items-center grow relative">
          <Link2 className="field-icon" />
          <input
            aria-label="URL"
            className="address"
            type="url"
            name="url"
            placeholder="https://example.com"
            autoComplete="off"
            maxLength={2048}
            required
          />
        </div>
        <button disabled={busy} className="primary">
          {busy ? (
            <>
              <LoaderCircle className="animate-spin" />
              Scanning…
            </>
          ) : (
            <>
              <ScanLine />
              Scan URL
            </>
          )}
        </button>
      </div>
      <p>
        Text only. No site is opened. Remove private information before
        scanning. Query strings and fragments are discarded.
      </p>
    </form>
  );
}
