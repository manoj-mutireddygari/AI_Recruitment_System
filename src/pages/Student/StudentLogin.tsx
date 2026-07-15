import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { LogIn } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { verifySession } from "../../services/auth.service";

// 1. Define Form Validation Schema
const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function StudentLogin() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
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

  // 2. Handle Login Submission
  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setErrorText(null);
    try {
      await login(data.email, data.password);
      const profile = await verifySession();
      if (profile.role !== "student") {
        await logout();
        throw new Error("Unauthorized access. Student portal requires a student account.");
      }
      navigate("/student/dashboard");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.response?.data?.error?.message || err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <AuthLayout
      role="student"
      title="Elevate Your Career Path."
      subtitle="Discover personalized recommendations, review your resume with AI insight, and connect directly with high-growth teams."
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Creating secure session...</p>
      </div>

      <div className="auth-card-header">
        <h1>Student Login</h1>
        <p>Enter your credentials to access your talent profile</p>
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
        {/* Email Field */}
        <AuthInput
          label="Email Address"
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

        {/* Remember Me & Forgot Password Row */}
        <div className="auth-form-row">
          <label className="auth-checkbox-label">
            <input type="checkbox" {...register("rememberMe")} />
            Remember Me
          </label>
          <Link
            to="/student-forgot-password"
            className="auth-link"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Submit Button */}
        <button type="submit" className="auth-btn-primary magnetic">
          <LogIn size={16} /> Login
          <span className="auth-btn-shine" />
        </button>
      </form>

      <div className="auth-card-footer">
        Don't have an account?{" "}
        <Link to="/student-register" className="auth-link">
          Register
        </Link>
      </div>
    </AuthLayout>
  );
}
