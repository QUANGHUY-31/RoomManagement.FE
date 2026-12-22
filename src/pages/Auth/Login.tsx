import { useState } from "react";
import { login } from "../../services/authService";
import { getSession, homePath } from "../../services/session";
import type { UserRole } from "../../types/auth";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const [params] = useSearchParams();
  const returnTo = params.get("returnTo");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const destination = (role: UserRole) =>
    role === "Tenant" && returnTo?.startsWith("/payment-result?") ? returnTo : homePath(role);

  const session = getSession();
  if (session) return <Navigate to={destination(session.role)} replace />;

  const handleLogin = async () => {
    try {
      setLoading(true);

      const res = await login({
        username,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);

      window.location.href = destination(res.data.role);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          alert("Không thể kết nối tới server");
        } else if (err.response.status === 401) {
          alert("Sai tài khoản hoặc mật khẩu");
        } else {
          alert("Server đang gặp lỗi");
        }
      } else {
        alert("Có lỗi xảy ra");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-8 shadow-sm">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">
            Đăng nhập
          </h1>

          <p className="text-neutral-500">
            Quản lý phòng trọ
          </p>
        </div>

        {/* FORM */}
        <div className="space-y-4">
          {/* USERNAME */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Tài khoản
            </label>

            <input
              type="text"
              placeholder="Nhập username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Mật khẩu
            </label>

            <input
              type="password"
              placeholder="Nhập mật khẩu..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLogin();
                }
              }}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
          </div>

          {/* BUTTON */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-neutral-900 text-white font-medium hover:bg-black transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </div>

        {/* FOOTER */}
        <div className="mt-6 text-center text-sm text-neutral-500">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="text-neutral-900 font-medium hover:underline"
          >
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
}