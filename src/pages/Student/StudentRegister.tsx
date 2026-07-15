import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { UserPlus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

// 1. Define Student Registration Validation Schema
const registerSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().min(1, "Email is required").email("Invalid email format"),
    phone: z
      .string()
      .min(1, "Phone number is required")
      .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone format (e.g., +15550199)"),
    college: z.string().min(1, "College/University is required"),
    degree: z.string().min(1, "Degree is required"),
    branch: z.string().min(1, "Branch/Field of study is required"),
    graduationYear: z
      .string()
      .min(1, "Graduation year is required")
      .regex(/^\d{4}$/, "Must be a 4-digit year")
      .refine((val) => {
        const yr = parseInt(val, 10);
        return yr >= 2020 && yr <= 2035;
      }, "Must be between 2020 and 2035"),
    linkedin: z
      .string()
      .url("Must be a valid LinkedIn URL")
      .or(z.literal(""))
      .optional(),
    github: z
      .string()
      .url("Must be a valid GitHub URL")
      .or(z.literal(""))
      .optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    agreeTerms: z.boolean().refine((val) => val === true, "You must accept the terms and conditions"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function StudentRegister() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      college: "",
      degree: "",
      branch: "",
      graduationYear: "",
      linkedin: "",
      github: "",
      password: "",
      confirmPassword: "",
      agreeTerms: false,
    },
  });

  const { registerStudent: handleRegister } = useAuth();
  const [errorText, setErrorText] = useState<string | null>(null);

  // 2. Handle Account Registration Submission
  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    setErrorText(null);
    try {
      await handleRegister(data);
      navigate("/student/dashboard");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.response?.data?.error?.message || err.message || "Failed to create your student account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      role="student"
      title="Elevate Your Career Path."
      subtitle="Discover personalized recommendations, review your resume with AI insight, and connect directly with high-growth teams."
      wide
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Creating your secure account...</p>
      </div>

      <div className="auth-card-header">
        <h1>Student Registration</h1>
        <p>Create your candidate account to unlock AI recruitment matches</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
        {errorText && (
          <div style={{
            gridColumn: "1 / -1",
            padding: "10px 12px",
            borderRadius: 6,
            background: "rgba(220, 38, 38, 0.08)",
            border: "1px solid rgba(220, 38, 38, 0.15)",
            color: "#dc2626",
            fontSize: 12.5,
            lineHeight: 1.4,
            marginBottom: 10
          }}>
            {errorText}
          </div>
        )}
        {/* Name Fields Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="First Name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <AuthInput
            label="Last Name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>

        {/* Contact Fields Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Email Address"
            type="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <AuthInput
            label="Phone Number"
            type="tel"
            placeholder="+15550199"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>

        {/* Education Fields Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="College / University"
            error={errors.college?.message}
            {...register("college")}
          />
          <AuthInput
            label="Degree"
            type="select"
            options={[
              { value: "B.S. / B.E. / B.Tech", label: "B.S. / B.E. / B.Tech" },
              { value: "M.S. / M.E. / M.Tech", label: "M.S. / M.E. / M.Tech" },
              { value: "Ph.D.", label: "Ph.D." },
              { value: "MBA", label: "MBA" },
              { value: "BCA / MCA", label: "BCA / MCA" },
              { value: "Other", label: "Other" },
            ]}
            error={errors.degree?.message}
            {...register("degree")}
          />
        </div>

        {/* Study Field and Graduation Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Branch / Major"
            error={errors.branch?.message}
            {...register("branch")}
          />
          <AuthInput
            label="Graduation Year"
            type="number"
            placeholder="2026"
            error={errors.graduationYear?.message}
            {...register("graduationYear")}
          />
        </div>

        {/* Social Links Row (Optional) */}
        <div className="auth-form-grid">
          <AuthInput
            label="LinkedIn URL (Optional)"
            error={errors.linkedin?.message}
            {...register("linkedin")}
          />
          <AuthInput
            label="GitHub Profile URL (Optional)"
            error={errors.github?.message}
            {...register("github")}
          />
        </div>

        {/* Password Fields Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register("password")}
          />
          <AuthInput
            label="Confirm Password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </div>

        {/* Terms Checkbox */}
        <div className="auth-input-group">
          <label className="auth-checkbox-label">
            <input type="checkbox" {...register("agreeTerms")} />
            I agree to the Terms of Service and Privacy Policy
          </label>
          {errors.agreeTerms && (
            <span className="auth-input-error" role="alert">
              {errors.agreeTerms.message}
            </span>
          )}
        </div>

        {/* Submit Button */}
        <button type="submit" className="auth-btn-primary magnetic">
          <UserPlus size={16} /> Create Account
          <span className="auth-btn-shine" />
        </button>
      </form>

      <div className="auth-card-footer">
        Already have an account?{" "}
        <Link to="/student-login" className="auth-link">
          Login
        </Link>
      </div>
    </AuthLayout>
  );
}
