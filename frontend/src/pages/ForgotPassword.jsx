import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2, Mail, ArrowLeft, CheckCircle, AlertTriangle } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { forgotPassword, error } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await forgotPassword(email);
    setIsLoading(false);
    if (result.success) {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-mesh flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-sm glass-card p-8 text-center" style={{ borderRadius: "28px" }}>
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-main mb-2">Check Your Email</h2>
          <p className="text-dim text-sm mb-6">
            We've sent password reset instructions to {email}
          </p>
          <Link to="/login" className="btn-primary w-full inline-block" style={{ borderRadius: "14px", padding: "14px" }}>
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh flex flex-col items-center justify-center p-5 relative overflow-hidden">
      <div className="orb orb-indigo w-72 h-72 -top-24 -right-20 opacity-50 animate-orb-float" />
      
      <div className="w-full max-w-sm glass-card p-8 animate-slide-up" style={{ borderRadius: "28px" }}>
        <Link to="/login" className="flex items-center gap-2 text-dim hover:text-main transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Login</span>
        </Link>

        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-500/20 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-primary-400" />
        </div>

        <h2 className="text-2xl font-bold text-main mb-2 text-center">Reset Password</h2>
        <p className="text-dim text-sm mb-6 text-center">
          Enter your email and we'll send you instructions to reset your password
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-dim uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-dim/40" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-premium pl-11"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl text-sm text-red-300 flex items-center gap-2" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <AlertTriangle className="w-4 h-4" /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ borderRadius: "14px", padding: "14px" }}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Reset Link"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
