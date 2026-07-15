import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { Briefcase } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { verifySession } from "../../services/auth.service";

// 1. Define HR Login Validation Schema
const hrLoginSchema = z.object({
  email: z
    .string()
    .min(1, "Company email is required")
    .email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type HRLoginFormValues = z.infer<typeof hrLoginSchema>;

export default function HRLogin() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HRLoginFormValues>({
    resolver: zodResolver(hrLoginSchema),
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
  const onSubmit = async (data: HRLoginFormValues) => {
    setLoading(true);
    setErrorText(null);
    try {
      await login(data.email, data.password);
      const profile = await verifySession();
      if (profile.role !== "hr") {
        await logout();
        throw new Error("Unauthorized access. Recruiter portal requires an HR account.");
      }
      navigate("/hr/dashboard");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.response?.data?.error?.message || err.message || "Failed to log in. Please check your HR credentials.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <AuthLayout
      role="hr"
      title="Discover Extraordinary Talent."
      subtitle="Experience automated decision intelligence. Let AI surface the top candidate signals and streamline your interview loop."
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Verifying corporate credentials...</p>
      </div>

      <div className="auth-card-header">
        <h1>HR Portal Login</h1>
        <p>Sign in to manage your company recruitment pipeline</p>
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
        {/* Company Email Field */}
        <AuthInput
          label="Company Email"
          type="email"
          placeholder="name@company.com"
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
            to="/hr-forgot-password"
            className="auth-link"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Submit Button */}
        <button type="submit" className="auth-btn-primary magnetic">
          <Briefcase size={16} /> Login
          <span className="auth-btn-shine" />
        </button>
      </form>

      <div className="auth-card-footer">
        Register your organization?{" "}
        <Link to="/hr-register" className="auth-link">
          Register
        </Link>
      </div>
    </AuthLayout>
  );
}
