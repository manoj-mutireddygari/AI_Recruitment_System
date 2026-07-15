import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { verifySession } from "../../services/auth.service";

// 1. Define Admin Login Validation Schema
const adminSchema = z.object({
  email: z.string().min(1, "Admin email is required").email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

type AdminFormValues = z.infer<typeof adminSchema>;

export default function AdminLogin() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminFormValues>({
    resolver: zodResolver(adminSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { login, logout, userProfile, currentUser, loading: authLoading } = useAuth();
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && currentUser && userProfile) {
      if (userProfile.role === "admin") navigate("/admin/dashboard");
      else if (userProfile.role === "hr") navigate("/hr/dashboard");
      else if (userProfile.role === "student") navigate("/student/dashboard");
    }
  }, [currentUser, userProfile, authLoading, navigate]);

  // 2. Handle Admin Secure Login
  const onSubmit = async (data: AdminFormValues) => {
    setLoading(true);
    setErrorText(null);
    try {
      await login(data.email, data.password);
      
      // Fetch profile directly via verifySession to inspect role synchronously
      const profile = await verifySession();
      if (profile.role !== "admin") {
        await logout();
        throw new Error("Unauthorized access. Admin privileges required.");
      }

      navigate("/admin/dashboard");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.response?.data?.error?.message || err.message || "Failed to log in. Please check your admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      role="admin"
      title="System Administration"
      subtitle="Manage user approvals, audit security compliance, and control the decision models powering Elevate."
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Establishing encrypted channel...</p>
      </div>

      <div className="auth-card-header">
        <h1>Elevate Administration</h1>
        <p>Authenticate with your administrative credentials to continue</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
        {errorText && (
          <div style={{
            padding: "10px 12px",
            borderRadius: 6,
            background: "rgba(220, 38, 38, 0.08)",
            border: "1px solid rgba(220, 38, 38, 0.15)",
            color: "#dc2626",
            fontSize: 12.5,
            lineHeight: 1.4
          }}>
            {errorText}
          </div>
        )}
        {/* Admin Email Field */}
        <AuthInput
          label="Admin Email"
          type="email"
          error={errors.email?.message}
          {...register("email")}
        />

        {/* Password Field */}
        <AuthInput
          label="Password"
          type="password"
          error={errors.password?.message}
          {...register("password")}
        />

        {/* Forgot Password Row */}
        <div className="auth-form-row" style={{ justifyContent: "flex-end" }}>
          <Link
            to="/admin-forgot-password"
            className="auth-link"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Submit Button */}
        <button type="submit" className="auth-btn-primary magnetic" style={{ marginTop: "8px" }}>
          <ShieldCheck size={16} /> Secure Login
          <span className="auth-btn-shine" />
        </button>
      </form>
    </AuthLayout>
  );
}
