import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import Avatar from "../components/Avatar";
import { formatDate } from "../dates";
import { useToast } from "../ToastContext";

export default function Admin() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .adminUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function changeRole(id, role) {
    try {
      const updated = await api.setUserRole(id, role);
      setUsers((list) => list.map((u) => (u.id === id ? updated : u)));
      toast.success(`${updated.full_name} is now ${role === "admin" ? "an admin" : "a user"}`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Users</h1>
          <p className="sub">
            {loading ? "Loading…" : `${users.length} registered ${users.length === 1 ? "user" : "users"}`}
          </p>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="card flush">
        {loading ? (
          <div className="page-loading">
            <span className="spinner" />
            Loading users…
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-cell">
                        <Avatar name={u.full_name} size="sm" solid />
                        <div>
                          <strong>{u.full_name}</strong>
                          <small>{u.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? "confirmed" : "cancelled"}`}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{formatDate(u.created_at)}</td>
                    <td>
                      <select
                        className="role-select"
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        disabled={u.id === me.id} // don't let an admin demote themselves by accident
                        title={u.id === me.id ? "You can't change your own role" : ""}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
