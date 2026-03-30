import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Sparkles,
  Mail,
  Lock,
  Share2,
} from "lucide-react";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const { login, socialLogin, forgotPassword, error, setError } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await login(formData.email, formData.password);
    setIsLoading(false);
    if (result.success) navigate("/");
  };

  const handleSocialLogin = async (provider) => {
    setSocialLoading(provider);
    const result = await socialLogin(provider);
    setSocialLoading(null);
    if (result.success) {
      navigate("/");
    }
  };

  const handleForgotPassword = async () => {
    const email = prompt("Enter your email to reset password:");
    if (email) {
      setIsLoading(true);
      const result = await forgotPassword(email);
      setIsLoading(false);
      if (result.success) {
        alert(result.message);
      } else {
        alert(result.error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-mesh flex flex-col items-center justify-center p-5 relative overflow-hidden">
      <div className="orb orb-indigo w-72 h-72 -top-24 -right-20 opacity-50 animate-orb-float" />
      <div className="orb orb-pink w-56 h-56 -bottom-16 -left-16 opacity-40" style={{ animationDelay: "1.5s" }} />

      <div className="text-center mb-8 animate-slide-up">
        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)", boxShadow: "0 0 40px rgba(99,102,241,0.5)" }}>
          <MapPin className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-main">Day<span className="gradient-text">Trip</span></h1>
        <p className="text-dim text-xs mt-1 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3 text-primary-400" /> AI Travel Companion
        </p>
      </div>

      <div className="w-full max-w-sm glass-card p-8 animate-slide-up" style={{ animationDelay: "0.1s", borderRadius: "28px" }}>
        <div className="mb-7">
          <h2 className="text-2xl font-bold text-main">Welcome back</h2>
          <p className="text-dim text-sm mt-1">Sign in to continue your journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-dim uppercase tracking-wider">Email</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-dim/40 group-focus-within:text-primary-500 transition-colors" />
              <input type="email" name="email" value={formData.email} onChange={handleChange} required className="input-premium" placeholder="you@example.com" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold text-dim uppercase tracking-wider">Password</label>
              <button type="button" onClick={handleForgotPassword} className="text-xs text-primary-400 hover:text-primary-300 font-medium">Forgot password?</button>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-dim/40 group-focus-within:text-primary-500 transition-colors" />
              <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} required className="input-premium pr-12" placeholder="Enter your password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-dim/30 hover:text-dim/70">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl text-sm text-red-300 flex items-center gap-2" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <span>⚠️</span> {error}
            </div>
          )}

          <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2 disabled:opacity-60" style={{ borderRadius: "14px", padding: "14px" }}>
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-adaptive/20"></div>
          </div>
          <div className="relative flex justify-center text-[10px] items-center">
            <span className="px-3 bg-adaptive text-dim font-bold uppercase tracking-widest">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => handleSocialLogin("Google")} disabled={socialLoading} className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-adaptive/30 border border-adaptive hover:bg-adaptive/60 transition-all font-medium text-xs text-main/70 disabled:opacity-50">
            {socialLoading === "Google" ? <Loader2 className="w-4 h-4 animate-spin" /> : <img src="https://www.google.com/favicon.ico" alt="G" className="w-4 h-4" />}
            Google
          </button>
          <button onClick={() => handleSocialLogin("Facebook")} disabled={socialLoading} className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-adaptive/30 border border-adaptive hover:bg-adaptive/60 transition-all font-medium text-xs text-main/70 disabled:opacity-50">
            {socialLoading === "Facebook" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4 text-[#1877F2]" />}
            Facebook
          </button>
        </div>

        <div className="mt-8 pt-6" style={{ borderTop: "1px solid var(--glass-border)" }}>
          <p className="text-center text-sm text-dim">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary-400 font-semibold hover:text-primary-300 transition-colors">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
