import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Backdrop from "../../components/ui/Backdrop";
import { useAuth } from "../../context/Auth";
import { Logo, Field } from "../../components/ui/Common";
import api from "../../services/api";
export default function Login({ register = false }) {
  const { user, setUser, admin } = useAuth();
  const [busy, set] = useState(false),
    [error, warn] = useState("");
  if (user) return <Navigate replace to={admin ? "/admin" : "/dashboard"} />;
  async function submit(e) {
    e.preventDefault();
    set(true);
    try {
      setUser(
        await api.post(
          register ? "/auth/register" : "/auth/login",
          Object.fromEntries(new FormData(e.target)),
        ),
      );
    } catch (e) {
      warn(e.message);
    } finally {
      set(false);
    }
  }
  return (
    <main className="auth">
      <Backdrop />
      <form className="glass stack" onSubmit={submit}>
        <Logo />
        <h1>{register ? "Create your account" : "Log in to PhishGuard"}</h1>
        {register && <Field name="name" label="Full name" maxLength={80} />}
        <Field
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
        />
        <Field
          name="password"
          label="Password"
          type="password"
          minLength={8}
          autoComplete={register ? "new-password" : "current-password"}
          placeholder={register ? "At least 8 characters" : ""}
        />
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Log in"}
        </button>
        <p>
          {register ? "Already registered?" : "New to PhishGuard?"}{" "}
          <Link to={register ? "/login" : "/register"}>
            {register ? "Log in" : "Create an account"}
          </Link>
        </p>
      </form>
    </main>
  );
}
