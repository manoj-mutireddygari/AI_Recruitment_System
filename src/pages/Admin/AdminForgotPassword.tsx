import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { Mail } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../config/firebase";

const forgotSchema = z.object({
  email: z.string().min(1, "Admin email is required").email("Invalid email format"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export default function AdminForgotPassword() {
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

  const [errorText, setErrorText] = useState<string | null>(null);

  const onSubmit = async (data: ForgotFormValues) => {
    setLoading(true);
    setErrorText(null);
    try {
      await sendPasswordResetEmail(auth, data.email);
      setSubmitted(true);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to dispatch password recovery link. Make sure the email is valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      role="admin"
      title="Secure System Administration."
      subtitle="Verify system credentials. Enter your administrator email below to dispatch a secure 2FA system override/recovery link."
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Initiating administrator credentials recovery...</p>
      </div>

      {!submitted ? (
        <>
          <div className="auth-card-header">
            <h1>Admin Recovery</h1>
            <p>Enter your system administrator email to trigger recovery dispatch</p>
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
                lineHeight: 1.4,
                marginBottom: 12
              }}>
                {errorText}
              </div>
            )}
            <AuthInput
              label="Administrator Email"
              type="email"
              placeholder="admin@elevate.ai"
              error={errors.email?.message}
              {...register("email")}
            />

            <button type="submit" className="auth-btn-primary magnetic" style={{ marginTop: "8px" }}>
              Dispatch Recovery Override
            </button>

            <div className="auth-card-footer">
              <p>
                Remembered system credentials? <Link to="/admin-login" className="auth-link">Login</Link>
              </p>
            </div>
          </form>
        </>
      ) : (
        <div className="auth-success-state">
          <div className="auth-success-icon-wrapper">
            <Mail className="auth-success-icon" size={24} />
          </div>
          <h1>Dispatch Successful</h1>
          <p>
            An override reset token has been dispatched to your verified system administrator email address. Please click the system link to proceed.
          </p>
          <Link to="/admin-login" className="auth-btn-primary magnetic" style={{ width: "100%", textDecoration: "none", display: "inline-block", textAlign: "center" }}>
            Back to System Login
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
