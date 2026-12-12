import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import useData from "../../hooks/useData";
import { Load, Title, date } from "../../components/ui/Common";
import api from "../../services/api";
export default function UserManagement() {
  const [q, search] = useState(""),
    [status, set] = useState("");
  const query = useData("/admin/users?" + new URLSearchParams({ q, status }));
  async function update(user, remove) {
    if (
      remove &&
      !confirm(
        "Permanently delete " +
          user.email +
          " and all associated reports and quizzes?",
      )
    )
      return;
    const path = "/admin/users/" + user._id;
    try {
      const result = await (remove
        ? api.delete(path)
        : api.patch(path + "/status", { isActive: !user.isActive }));
      toast.success(result.message);
      query.reload();
    } catch {}
  }
  return (
    <>
      <Title
        title="User management"
        sub="Manage access for registered users."
      />
      <div className="bar">
        <input
          placeholder="Search name or email"
          aria-label="Search users"
          maxLength={256}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Account status"
          onChange={(e) => set(e.target.value)}
        >
          <option value="">All accounts</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <Load query={query}>
        {(users) => (
          <div className="panel stack">
            {users.map((u) => (
              <div key={u._id} className="row entry">
                <div className="min-w-0">
                  <b>{u.name}</b>
                  <p>{u.email}</p>
                  <p>
                    Joined {date(u.createdAt)}, {u.scans} scans
                  </p>
                </div>
                <span className={u.isActive ? "badge on" : "badge"}>
                  {u.isActive ? "Active" : "Inactive"}
                </span>
                <button onClick={() => update(u, false)}>
                  {u.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  className="danger"
                  aria-label="Delete user"
                  onClick={() => update(u, true)}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
            {!users.length && <p>No users found.</p>}
          </div>
        )}
      </Load>
    </>
  );
}
