import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { register } from "../../services/authService";

export default function Register() {
  // 🔥 Nếu đã login thì redirect
  const token = localStorage.getItem("token");

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const passwordMismatch =
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const handleRegister = async () => {
    try {
      // 🔥 Validate confirm password
      if (password !== confirmPassword) {
        alert("Mật khẩu xác nhận không khớp");
        return;
      }
      if (username.length < 3 || username.length > 20) {
        alert("Username tối thiểu 3 ký tự");
        return;
      }

      if (password.length < 6) {
        alert("Mật khẩu tối thiểu 6 ký tự");
        return;
      }

      if(!/^\d{10,}$/.test(phone)) {
        alert("Số điện thoại không hợp lệ");
        return;
      }

      setLoading(true);

      await register({
        username,
        phone,
        password,
      });

      alert("Đăng ký thành công");

      window.location.href = "/login";
    } catch (err: any) {
      console.error(err);

      alert(
        err?.response?.data?.message ||
        "Đăng ký thất bại"
      );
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
            Đăng ký
          </h1>

          <p className="text-neutral-500">
            Tạo tài khoản mới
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
              onChange={(e) => { 
              const value = e.target.value;
              setUsername(value.replace(/\s/g, ""));
              }}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
          </div>

          {/* PHONE */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Số điện thoại
            </label>

            <input
              type="text"
              placeholder="Nhập số điện thoại..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Xác nhận mật khẩu
            </label>

            <input
              type="password"
              placeholder="Nhập lại mật khẩu..."
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 ${passwordMismatch
                  ? "border-red-500 focus:ring-red-500"
                  : "border-neutral-200 focus:ring-neutral-900"
                }`}
            />

            {passwordMismatch && (
              <p className="text-red-500 text-sm mt-2">
                Mật khẩu xác nhận không khớp
              </p>
            )}
          </div>

          {/* BUTTON */}
          <button
            onClick={handleRegister}
            disabled={
              loading ||
              !username ||
              !phone ||
              !password ||
              !confirmPassword ||
              passwordMismatch
            }
            className="w-full py-3 rounded-xl bg-neutral-900 text-white font-medium hover:bg-black transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </div>

        {/* FOOTER */}
        <div className="mt-6 text-center text-sm text-neutral-500">
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            className="text-neutral-900 font-medium hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}