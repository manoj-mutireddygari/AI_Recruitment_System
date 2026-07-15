import React, { forwardRef, useState } from "react";
import { AlertCircle } from "lucide-react";

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement> {
  label: string;
  error?: string;
  type?: string;
  options?: Array<{ value: string; label: string }>;
}

export const AuthInput = forwardRef<HTMLInputElement & HTMLSelectElement, AuthInputProps>(
  ({ label, error, type = "text", options, className = "", ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    const handleFocus = (e: React.FocusEvent<any>) => {
      setFocused(true);
      if (props.onFocus) props.onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<any>) => {
      setFocused(false);
      if (props.onBlur) props.onBlur(e);
    };

    const isSelect = type === "select" && options;

    return (
      <div className={`auth-input-group ${focused ? "is-focused" : ""} ${error ? "has-error" : ""} ${className}`}>
        <label className="auth-input-label">{label}</label>
        <div className="auth-input-container">
          {isSelect ? (
            <select
              ref={ref}
              {...(props as any)}
              onFocus={handleFocus}
              onBlur={handleBlur}
            >
              <option value="" disabled hidden></option>
              {options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={type}
              ref={ref}
              {...(props as any)}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          )}
          <div className="auth-input-glow" />
        </div>
        
        {error && (
          <span className="auth-input-error" role="alert">
            <AlertCircle size={12} /> {error}
          </span>
        )}
      </div>
    );
  }
);

AuthInput.displayName = "AuthInput";
