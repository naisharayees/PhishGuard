import { Link } from "react-router-dom";
import { useState, useDeferredValue } from "react";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/Auth";
import useData from "../../hooks/useData";
import { Load, Title, date, Badge, risks } from "../../components/ui/Common";
import api from "../../services/api";
import Url from "../../components/ui/Url";
export default function ScanHistory() {
  const { admin } = useAuth(),
    [filters, set] = useState({ q: "", risk: "", sort: "date", page: 1 });
  const path = (admin ? "/admin" : "") + "/scans",
    params = useDeferredValue(new URLSearchParams(filters).toString()),
    query = useData(path + "?" + params);
  function change(e) {
    set({ ...filters, [e.target.name]: e.target.value, page: 1 });
  }
  async function download() {
    try {
      const blob = await api.get(path + "?" + params + "&export=csv", {
        responseType: "blob",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "scans.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch {}
  }
  async function remove(s, total) {
    if (!confirm("Permanently delete this report?")) return;
    try {
      await api.delete(path + "/" + s._id);
      toast.success("Report deleted");
      if (filters.page > 1 && total % 10 === 1)
        set({ ...filters, page: filters.page - 1 });
      else query.reload();
    } catch {}
  }
  return (
    <>
      <Title
        title={admin ? "Scan management" : "Scan history"}
        sub="Saved addresses exclude query strings and fragments."
      />
      <div className="bar">
        <input
          name="q"
          aria-label="Search URLs"
          placeholder="Search URLs"
          maxLength={256}
          onChange={change}
        />
        <select name="risk" aria-label="Risk" onChange={change}>
          <option value="">All risks</option>
          {risks.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select name="sort" aria-label="Sort" onChange={change}>
          <option value="date">Newest first</option>
          <option value="score">Highest score</option>
        </select>
        <button onClick={download}>
          <Download />
          Export CSV
        </button>
      </div>
      <Load query={query}>
        {({ items, total }) => (
          <section className="panel stack">
            {items.length ? (
              items.map((s) => (
                <div className="row entry" key={s._id}>
                  <div className="min-w-0">
                    <div className="break-all">
                      <Url value={s.url} />
                    </div>
                    <p>
                      {admin && s.userId?.email + ", "}
                      {date(s.scannedAt)}
                    </p>
                  </div>
                  <b className="num">{s.riskScore}/100</b>
                  <Badge risk={s.classification} />
                  <Link to={(admin ? "/admin" : "") + "/report/" + s._id}>
                    View report
                  </Link>
                  <button
                    aria-label="Delete report"
                    className="danger"
                    onClick={() => remove(s, total)}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))
            ) : (
              <p>No matching scans.</p>
            )}
            {total > 10 && (
              <div className="row">
                <button
                  disabled={filters.page === 1}
                  onClick={() => set({ ...filters, page: filters.page - 1 })}
                >
                  Previous
                </button>
                {filters.page} / {Math.ceil(total / 10)}
                <button
                  disabled={filters.page * 10 >= total}
                  onClick={() => set({ ...filters, page: filters.page + 1 })}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        )}
      </Load>
    </>
  );
}
