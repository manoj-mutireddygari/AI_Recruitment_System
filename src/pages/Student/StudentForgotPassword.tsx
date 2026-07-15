import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { Mail } from "lucide-react";

const forgotSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email format"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export default function StudentForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotFormValues) => {
    setLoading(true);
    console.log("Submitting Student Forgot Password email:", data);
    
    // Simulate network latency
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  return (
    <AuthLayout
      role="student"
      title="Recover Your Talent Account."
      subtitle="Enter your email to receive recovery instructions. We'll get you back on track to finding your dream roles."
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Sending verification email...</p>
      </div>

      {!submitted ? (
        <>
          <div className="auth-card-header">
            <h1>Forgot Password</h1>
            <p>Enter your email and we'll send you recovery link instructions</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
            <AuthInput
              label="Email Address"
              type="email"
              placeholder="you@university.edu"
              error={errors.email?.message}
              {...register("email")}
            />

            <button type="submit" className="auth-btn-primary magnetic" style={{ marginTop: "8px" }}>
              Send Reset Link
            </button>

            <div className="auth-card-footer">
              <p>
                Remembered your password? <Link to="/student-login" className="auth-link">Login</Link>
              </p>
            </div>
          </form>
        </>
      ) : (
        <div className="auth-success-state">
          <div className="auth-success-icon-wrapper">
            <Mail className="auth-success-icon" size={24} />
          </div>
          <h1>Check Your Email</h1>
          <p>
            We've sent a password reset link to your email address. Please click the link in that email to reset your password.
          </p>
          <Link to="/student-login" className="auth-btn-primary magnetic" style={{ width: "100%", textDecoration: "none", display: "inline-block", textAlign: "center" }}>
            Back to Login
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
