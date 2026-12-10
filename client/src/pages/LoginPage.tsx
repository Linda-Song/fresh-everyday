import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import Footer from "../components/Footer";

// Login page: a simple email + password form.
// The actual login (calling the API and saving the token) is done by
// AuthContext; this page only collects the input and shows the result.
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Form fields, plus UI state for the error message and the button lock.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Try to log in. On success, go to the home page.
  // On failure, show the server's error message.
  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in");
    } finally {
      // Always unlock the button, whether it worked or not.
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Header />

      <main className="mx-auto max-w-[420px] px-6 py-10">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-2xl border-2 border-line bg-white p-6"
        >
          <h1 className="font-heading text-[26px]">Log in</h1>

          {/* `required` and type="email" give basic browser validation */}
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-lg border border-line px-3 font-normal outline-none focus:border-main"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-semibold">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-lg border border-line px-3 font-normal outline-none focus:border-main"
            />
          </label>

          {error && <p className="text-sm text-main-dark">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="h-11 cursor-pointer rounded-full bg-main-dark font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Logging in…" : "Log in"}
          </button>

          {/* Link for new users */}
          <p className="text-sm text-muted">
            New here?{" "}
            <Link to="/register" className="font-semibold text-main-dark">
              Create an account
            </Link>
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}
