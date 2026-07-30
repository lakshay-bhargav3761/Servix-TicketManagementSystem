import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loginError, setLoginError] = useState("");
  useEffect(() => {
  if (user) {
    if (user.role === "Admin") {
      navigate("/admin", { replace: true });
    } else if (user.role === "Staff") {
      navigate("/staff", { replace: true });
    } else {
      navigate("/user", { replace: true });
    }
  }
}, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setEmailError("");
    setPasswordError("");
    setLoginError("");

    let valid = true;

    if (!email.trim()) {
      setEmailError("Email is required.");
      valid = false;
    }

    if (!password.trim()) {
      setPasswordError("Password is required.");
      valid = false;
    }

    if (!valid) return;

    try {
      setLoading(true);

      const user = await login(email, password);

      if (user.role === "Admin") {
        navigate("/admin", { replace: true });
      } else if (user.role === "Staff") {
        navigate("/staff", { replace: true });
      } else {
        navigate("/user", { replace: true });
      }
    } catch (err) {
      setLoginError(
        err?.response?.data?.message ||
          "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-700 text-2xl font-bold text-white">
            S
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Servix
          </h1>

          <p className="mt-2 text-gray-500">
            SLA Based Request Management System
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              className={`field w-full ${
                emailError ? "border-red-500" : ""
              }`}
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError("");
                setLoginError("");
              }}
            />

            {emailError && (
              <p className="mt-1 text-sm text-red-600">
                {emailError}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>

            <input
              type="password"
              className={`field w-full ${
                passwordError || loginError
                  ? "border-red-500"
                  : ""
              }`}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordError("");
                setLoginError("");
              }}
            />

            {passwordError && (
              <p className="mt-1 text-sm text-red-600">
                {passwordError}
              </p>
            )}

            {loginError && (
              <p className="mt-1 text-sm text-red-600">
                {loginError}
              </p>
            )}
            <div className="mt-2 flex justify-end">
  <Link
    to="/forgot-password"
    className="text-sm font-medium text-brand-700 hover:underline"
  >
    Forgot Password?
  </Link>
</div>
          </div>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-brand-700"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}