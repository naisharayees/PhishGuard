import { Link } from "react-router-dom";
import { useAuth } from "../../context/Auth";
import useData from "../../hooks/useData";
import { Load, Title, date, Badge } from "../../components/ui/Common";
import {
  Metrics,
  Trend,
  Distribution,
} from "../../components/charts/Analytics";
import Url from "../../components/ui/Url";
import ScanForm from "../../components/scanner/ScanForm";
export default function Dashboard() {
  const { admin } = useAuth(),
    query = useData(admin ? "/admin/stats" : "/dashboard/stats");
  return (
    <>
      <Title
        title={admin ? "Admin overview" : "Overview"}
        sub={
          admin
            ? "Platform activity and account overview"
            : "Your personal URL security overview"
        }
      />
      {!admin && <ScanForm />}
      <Load query={query}>
        {(data) => (
          <>
            <Metrics data={data} admin={admin} />
            <div className="charts">
              <Trend title="Scan activity" data={data.activity} />
              <Distribution data={data} />
            </div>
            <section className="panel stack">
              <div className="row">
                <h2>Recent scans</h2>
                <Link to={admin ? "/admin/scans" : "/history"}>View all</Link>
              </div>
              {data.recent.map((s) => (
                <div key={s._id} className="row entry">
                  <div className="min-w-0">
                    <div className="truncate">
                      <Url value={s.url} />
                    </div>
                    <p>{date(s.scannedAt)}</p>
                  </div>
                  <Badge risk={s.classification} />
                  <Link to={(admin ? "/admin" : "") + "/report/" + s._id}>
                    Report
                  </Link>
                </div>
              ))}
              {!data.recent.length && (
                <p>No scans yet. Saved reports will appear here.</p>
              )}
            </section>
            {admin ? (
              <div className="twos">
                <Trend title="Registrations" data={data.registrations} />
                <section className="panel stack">
                  <h2>New users</h2>
                  {data.latest.map((u) => (
                    <div className="row" key={u._id}>
                      {u.name}
                      <p>{date(u.createdAt)}</p>
                    </div>
                  ))}
                  {!data.latest.length && <p>No registrations yet.</p>}
                </section>
              </div>
            ) : (
              <div className="tip">
                <h2>Safety tip</h2>
                <p>
                  Use a saved bookmark for sensitive accounts. Verify urgent
                  payment requests by phone.
                </p>
                <Link to="/awareness">Explore the Awareness centre</Link>
              </div>
            )}
          </>
        )}
      </Load>
    </>
  );
}
