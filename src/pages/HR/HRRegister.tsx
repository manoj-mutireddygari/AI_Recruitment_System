import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import AuthLayout from "../../components/auth/AuthLayout";
import { AuthInput } from "../../components/auth/AuthInput";
import { UserCheck, Upload, AlertCircle, FileText, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

// 1. Define HR Registration Validation Schema
const hrRegisterSchema = z
  .object({
    fullName: z.string().min(1, "Full name is required"),
    companyName: z.string().min(1, "Company name is required"),
    companyEmail: z
      .string()
      .min(1, "Company email is required")
      .email("Invalid email format"),
    phone: z.string().min(1, "Phone number is required"),
    designation: z.string().min(1, "Designation is required"),
    companyWebsite: z.string().min(1, "Company website is required").url("Must be a valid URL"),
    companySize: z.string().min(1, "Company size is required"),
    linkedin: z.string().min(1, "LinkedIn URL is required").url("Must be a valid URL"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptTerms: z.boolean().refine((val) => val === true, "You must accept the terms and conditions"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type HRRegisterFormValues = z.infer<typeof hrRegisterSchema>;

export default function HRRegister() {
  const [loading, setLoading] = useState(false);
  const [docFile, setDocFile] = useState<{ name: string; size: string } | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HRRegisterFormValues>({
    resolver: zodResolver(hrRegisterSchema),
    defaultValues: {
      fullName: "",
      companyName: "",
      companyEmail: "",
      phone: "",
      designation: "",
      companyWebsite: "",
      companySize: "",
      linkedin: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  // 2. Validate Document Upload Helper
  const validateFile = (file: File) => {
    const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setDocError("Only PDF, PNG, and JPG documents are allowed");
      return false;
    }
    // Max size: 5MB
    if (file.size > 5 * 1024 * 1024) {
      setDocError("File size must be under 5MB");
      return false;
    }
    
    setDocError(null);
    setDocFile({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
    });
    return true;
  };

  // Drag and Drop listeners
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateFile(e.target.files[0]);
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDocFile(null);
    setDocError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const { registerHR: handleRegister } = useAuth();
  const [errorText, setErrorText] = useState<string | null>(null);

  // 3. Handle HR Registration Submission
  const onSubmit = async (data: HRRegisterFormValues) => {
    // Custom check for document verification file
    if (!docFile) {
      setDocError("Please upload a company verification document");
      return;
    }

    setLoading(true);
    setErrorText(null);

    const names = data.fullName.trim().split(/\s+/);
    const firstName = names[0] || "";
    const lastName = names.slice(1).join(" ") || " ";

    try {
      await handleRegister({
        firstName,
        lastName,
        email: data.companyEmail,
        company: data.companyName,
        designation: data.designation,
        phone: data.phone,
        password: data.password,
      });

      alert("HR Account registered successfully! Awaiting Administrator approval.");
      navigate("/hr-login");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.response?.data?.error?.message || err.message || "Failed to register HR account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      role="hr"
      title="Discover Extraordinary Talent."
      subtitle="Experience automated decision intelligence. Let AI surface the top candidate signals and streamline your interview loop."
      wide
    >
      {/* Loading Overlay */}
      <div className={`auth-loading-overlay ${loading ? "is-loading" : ""}`}>
        <div className="auth-loading-spinner" />
        <p>Submitting registration documents...</p>
      </div>

      <div className="auth-card-header">
        <h1>Register Organization</h1>
        <p>Get started with decision intelligence hiring at Elevate</p>
      </div>

      {/* Premium Informative Alert Card */}
      <div className="hr-approval-info-box">
        <AlertCircle size={20} />
        <p>
          Your HR account requires administrator approval before it becomes active.
          You will receive an email once your account has been verified.
        </p>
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
            marginBottom: 14
          }}>
            {errorText}
          </div>
        )}
        {/* Name / Corporate Info Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Full Name"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <AuthInput
            label="Company Name"
            error={errors.companyName?.message}
            {...register("companyName")}
          />
        </div>

        {/* Corporate Email / Phone Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Company Email"
            type="email"
            placeholder="name@company.com"
            error={errors.companyEmail?.message}
            {...register("companyEmail")}
          />
          <AuthInput
            label="Phone Number"
            type="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>

        {/* Professional Designation / Website Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Designation / Job Title"
            error={errors.designation?.message}
            {...register("designation")}
          />
          <AuthInput
            label="Company Website"
            type="url"
            placeholder="https://company.com"
            error={errors.companyWebsite?.message}
            {...register("companyWebsite")}
          />
        </div>

        {/* Company Size / LinkedIn Row */}
        <div className="auth-form-grid">
          <AuthInput
            label="Company Size"
            type="select"
            options={[
              { value: "1-10", label: "1-10 employees" },
              { value: "11-50", label: "11-50 employees" },
              { value: "51-200", label: "51-200 employees" },
              { value: "201-1000", label: "201-1000 employees" },
              { value: "1000+", label: "1000+ employees" },
            ]}
            error={errors.companySize?.message}
            {...register("companySize")}
          />
          <AuthInput
            label="Personal LinkedIn URL"
            type="url"
            error={errors.linkedin?.message}
            {...register("linkedin")}
          />
        </div>

        {/* Verification Document Upload Zone */}
        <div className="auth-input-group">
          <label style={{ position: "static", transform: "none", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>
            Company Verification Document (PDF / PNG / JPG)
          </label>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInput}
            style={{ display: "none" }}
            accept=".pdf,.png,.jpg,.jpeg"
          />

          {!docFile ? (
            <div
              className={`file-upload-dropzone ${dragActive ? "drag-active" : ""}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="file-upload-content">
                <Upload size={24} className="file-upload-icon" />
                <p>
                  <span>Click to upload</span> or drag and drop
                </p>
                <small>PDF, PNG or JPG (Max size: 5MB)</small>
              </div>
            </div>
          ) : (
            <div className="uploaded-file-info">
              <span>
                <FileText size={16} /> {docFile.name} ({docFile.size})
              </span>
              <button onClick={removeFile}>
                <X size={16} /> Remove
              </button>
            </div>
          )}

          {docError && (
            <span className="auth-input-error" role="alert">
              <AlertCircle size={12} /> {docError}
            </span>
          )}
        </div>

        {/* Password Row */}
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

        {/* Terms checkbox */}
        <div className="auth-input-group">
          <label className="auth-checkbox-label">
            <input type="checkbox" {...register("acceptTerms")} />
            I accept that I am authorized to represent this company and agree to the Terms of Service
          </label>
          {errors.acceptTerms && (
            <span className="auth-input-error" role="alert">
              {errors.acceptTerms.message}
            </span>
          )}
        </div>

        {/* Submit button */}
        <button type="submit" className="auth-btn-primary magnetic">
          <UserCheck size={16} /> Submit Registration
          <span className="auth-btn-shine" />
        </button>
      </form>

      <div className="auth-card-footer">
        Already have an account?{" "}
        <Link to="/hr-login" className="auth-link">
          Login
        </Link>
      </div>
    </AuthLayout>
  );
}
