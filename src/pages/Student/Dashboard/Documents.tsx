import { useState, useEffect } from "react";
import { gsap } from "gsap";
import {
  FileText, Upload, Trash2, Clock
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface UserDocument {
  id: string;
  name: string;
  category: "Resume" | "Cover Letter" | "Certificate" | "Offer Letter";
  size: string;
  uploadedAt: string;
  version: string;
}

const CATEGORY_COLOR: Record<string, { bg: string; color: string }> = {
  "Resume":        { bg: "rgba(37,99,235,0.08)",  color: "#2563eb" },
  "Cover Letter":  { bg: "rgba(124,58,237,0.08)", color: "#7c3aed" },
  "Certificate":   { bg: "rgba(5,150,105,0.08)",  color: "#059669" },
  "Offer Letter":  { bg: "rgba(217,119,6,0.08)",  color: "#d97706" },
};

export default function Documents() {
  const [docs, setDocs] = useState<UserDocument[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDocs = async () => {
    try {
      const response = await apiClient.get("/student/documents");
      if (response.data?.success) {
        const list = response.data.data.map((d: any) => ({
          id: d.id,
          name: d.name,
          category: d.category || "Resume",
          size: d.size || "1.5 MB",
          uploadedAt: d.uploadedAt || "Recently",
          version: d.version || "v1.0"
        }));
        setDocs(list);
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  useEffect(() => {
    if (loading) return;
    gsap.fromTo(".doc-row", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: "power2.out" });
  }, [docs, loading]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + " MB";
    
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        const response = await apiClient.post("/student/documents", {
          name: file.name,
          size: sizeMB,
          fileData: base64Data
        });
        if (response.data?.success) {
          alert("Document uploaded successfully!");
          fetchDocs();
        }
      } catch (err: any) {
        console.error(err);
        alert(err.response?.data?.error?.message || "Failed to upload document");
      } finally {
        setIsUploading(false);
      }
    };
    reader.onerror = (error) => {
      console.error("FileReader error:", error);
      alert("Failed to read file contents");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this document permanently?")) return;
    try {
      await apiClient.delete(`/student/documents/${id}`);
      alert("Document deleted successfully!");
      fetchDocs();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to delete document");
    }
  };

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Document Vault</h1>
          <p className="sd-page-subtitle">Securely upload and manage your resumes, cover letters, certificates, and offer letters.</p>
        </div>
        <label htmlFor="file-vault-upload" className="sd-btn sd-btn-primary" style={{ cursor: "pointer" }} id="upload-doc-btn">
          <Upload size={14} />
          {isUploading ? "Uploading…" : "Upload Document"}
        </label>
        <input type="file" id="file-vault-upload" style={{ display: "none" }} onChange={handleFileInput} accept=".pdf,.doc,.docx" />
      </div>

      {/* Upload Drop Zone */}
      <div
        className="db-card"
        style={{
          border: "2px dashed var(--sd-border)",
          background: "rgba(37,99,235,0.01)",
          display: "flex", flexDirection: "column", alignItems: "center",
          textAlign: "center", padding: "32px 20px", cursor: "pointer"
        }}
        onDragOver={e => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => document.getElementById("file-vault-upload")?.click()}
      >
        <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(37,99,235,0.08)", color: "var(--sd-blue)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
          <Upload size={18} />
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>
          {isUploading ? "Uploading file..." : "Drag and drop your file here, or browse"}
        </div>
        <div style={{ fontSize: 11, color: "var(--sd-slate)", marginTop: 4 }}>
          Supports PDF, DOC, DOCX up to 10MB
        </div>
      </div>

      {/* Docs List */}
      <div className="db-card" style={{ marginTop: 24 }}>
        <div className="db-card-title">My Documents ({docs.length})</div>
        {loading ? (
          <div style={{ textAlign: "center", padding: 24, color: "var(--sd-slate)" }}>Loading vault documents...</div>
        ) : docs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "24px 0", color: "var(--sd-slate)" }}>
            No documents in your vault. Upload your resume to begin applying to positions.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {docs.map(doc => {
              const meta = CATEGORY_COLOR[doc.category] || CATEGORY_COLOR["Resume"];
              return (
                <div key={doc.id} className="doc-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", border: "1px solid var(--sd-border)", borderRadius: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: meta.bg, color: meta.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <FileText size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>{doc.name}</div>
                      <div style={{ fontSize: 11, color: "var(--sd-slate)", marginTop: 2 }}>
                        {doc.size} · Uploaded: {doc.uploadedAt}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      className="sd-btn sd-btn-danger sd-btn-sm"
                      style={{ padding: 6, height: "auto" }}
                      onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
