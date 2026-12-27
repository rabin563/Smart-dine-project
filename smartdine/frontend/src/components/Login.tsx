import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { axiosInstance } from "../api/axiosSetup";
import { setTokenToCookies } from "../api/cookies";
import { useAuth } from "../context/AuthContext";

const Login: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await axiosInstance.post("/token/", {
        username: email,
        password: password,
      });

      const { access, role, username } = response.data;
      const userEmail = email; // Keep real email
      const userRole = role || "customer";
      const userNameStr = username || email.split('@')[0];

      setTokenToCookies({ token: access, email: userEmail, role: userRole, username: userNameStr });

      // Update global auth context — no page reload needed
      login({ email: userEmail, role: userRole, username: userNameStr });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="flex justify-center items-center h-screen bg-[#0f172a] p-6 animate-in fade-in duration-1000">
      <div className="glass p-12 w-full max-w-md space-y-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500/0 via-amber-500 to-amber-500/0"></div>
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-amber-500 tracking-tighter">
            SMART DINE
          </h2>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
            Internal Management System
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">
              Identity Access
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all text-white placeholder:text-slate-600 shadow-inner"
              placeholder="admin@smartdine.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">
              Authentication Key
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all text-white placeholder:text-slate-600 shadow-inner pr-14"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-amber-500 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 py-3 rounded-xl">
              <p className="text-rose-500 text-[10px] font-black text-center uppercase tracking-widest">
                {error}
              </p>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-xs font-black uppercase tracking-widest shadow-amber-500/40 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Authorizing...
              </span>
            ) : (
              "Authorize Session"
            )}
          </button>
        </form>

        <div className="text-center pt-4">
          <p className="text-[10px] font-bold text-slate-600">
            Authorized Personnel Only. Session logs are recorded.
          </p>
        </div>
      </div>
    </div>
  );
};


export default Login;
