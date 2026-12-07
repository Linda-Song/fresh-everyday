import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not register");
    } finally {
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
          <h1 className="font-heading text-[26px]">Create an account</h1>

          <label className="flex flex-col gap-1 text-sm font-semibold">
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 rounded-lg border border-line px-3 font-normal outline-none focus:border-main"
            />
          </label>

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
            Password (at least 8 characters)
            <input
              type="password"
              required
              minLength={8}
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
            {loading ? "Creating…" : "Create account"}
          </button>

          <p className="text-sm text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-main-dark">
              Log in
            </Link>
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}
