import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../../context/Auth";
import { Load, Title, date, Avatar, Field } from "../../components/ui/Common";
import { Metrics } from "../../components/charts/Analytics";
import useData from "../../hooks/useData";
import api from "../../services/api";
export function Performance({ query }) {
  return (
    <Load query={query}>
      {(rows) => (
        <div className="panel stack">
          <h2>Recent quiz results</h2>
          {rows.length ? (
            rows.map((r) => (
              <div key={r._id} className="row">
                <p>{date(r.completedAt)}</p>
                <b>
                  {r.score}/{r.totalQuestions}
                </b>
              </div>
            ))
          ) : (
            <p>Take the quiz in the Awareness Centre to track your progress.</p>
          )}
        </div>
      )}
    </Load>
  );
}
export default function Profile() {
  const { user, setUser, admin } = useAuth(),
    [busy, set] = useState(false);
  const stats = useData(!admin && "/dashboard/stats"),
    quiz = useData(!admin && "/quiz/results");
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    set(true);
    try {
      if (data.currentPassword) {
        const r = await api.put("/auth/change-password", data);
        toast.success(r.message);
        setUser(null);
      } else {
        setUser(await api.put("/auth/profile", data));
        toast.success("Profile saved.");
      }
    } catch {
    } finally {
      set(false);
    }
  }
  return (
    <>
      <Title title="My profile" />
      <div className="panel flex gap-5 items-center">
        <Avatar user={user} />
        <div className="min-w-0">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <p className="capitalize">
            {user.role}, joined {date(user.createdAt)}
          </p>
        </div>
      </div>
      {!admin && <Load query={stats}>{(data) => <Metrics data={data} />}</Load>}
      <div className="twos">
        <form className="panel stack" onSubmit={submit}>
          <h2>Edit profile</h2>
          <Field
            label="Full name"
            name="name"
            maxLength={80}
            defaultValue={user.name}
          />
          <Field
            label="Email address"
            name="email"
            type="email"
            defaultValue={user.email}
          />
          <button disabled={busy} className="primary">
            Save changes
          </button>
        </form>
        <form className="panel stack" onSubmit={submit}>
          <h2>Change password</h2>
          <Field
            name="currentPassword"
            type="password"
            label="Current password"
            autoComplete="current-password"
          />
          <Field
            name="password"
            type="password"
            label="New password"
            minLength={8}
            autoComplete="new-password"
          />
          <button disabled={busy}>Update password</button>
        </form>
      </div>
      {!admin && <Performance query={quiz} />}
    </>
  );
}
