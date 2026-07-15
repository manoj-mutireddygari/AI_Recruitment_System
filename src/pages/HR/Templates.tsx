import { useState, useEffect } from "react";
import {
  Plus, Edit3, Trash2, Copy, X, FileText,
  MessageSquare, Mail, Gift, ClipboardList, Search
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

type TemplateType = "jd" | "question" | "email" | "offer" | "evaluation";

const TEMPLATE_TABS: { key: TemplateType; label: string; icon: React.ComponentType<any>; desc: string }[] = [
  { key: "jd",         label: "Job Description",         icon: FileText,      desc: "Reusable JD templates for common roles" },
  { key: "question",   label: "Question Templates",      icon: ClipboardList, desc: "MCQ and coding question sets"            },
  { key: "email",      label: "Email Templates",         icon: Mail,          desc: "Invitation, rejection & offer emails"    },
  { key: "offer",      label: "Offer Letter",            icon: Gift,          desc: "Standard offer letter formats"           },
  { key: "evaluation", label: "Interview Evaluation",    icon: MessageSquare, desc: "Interview scoring and rubric templates"  },
];

interface Template { id: string; name: string; type: TemplateType; content?: string; updatedAt: string; }

export default function Templates() {
  const [activeType, setActiveType] = useState<TemplateType>("jd");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [createModal, setCreateModal] = useState(false);
  const [editModal,   setEditModal]   = useState<Template | null>(null);
  const [newName, setNewName]         = useState("");
  const [newContent, setNewContent]   = useState("");
  const [search, setSearch]           = useState("");
  const [loading, setLoading]         = useState(true);

  const fetchTemplates = async () => {
    try {
      const response = await apiClient.get("/hr/templates");
      if (response.data?.success) {
        setTemplates(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load templates:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const filtered = templates.filter(t => t.type === activeType && (search === "" || t.name.toLowerCase().includes(search.toLowerCase())));

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      await apiClient.post("/hr/templates", {
        name: newName.trim(),
        type: activeType,
        content: newContent
      });
      setNewName("");
      setNewContent("");
      setCreateModal(false);
      alert("Template created successfully!");
      fetchTemplates();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to create template");
    }
  };

  const handleUpdate = async () => {
    if (!editModal) return;
    try {
      await apiClient.post(`/hr/templates/${editModal.id}`, {
        name: editModal.name,
        type: editModal.type,
        content: editModal.content
      });
      setEditModal(null);
      alert("Template updated successfully!");
      fetchTemplates();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to update template");
    }
  };

  const handleDuplicate = async (t: Template) => {
    try {
      await apiClient.post("/hr/templates", {
        name: t.name + " (Copy)",
        type: t.type,
        content: t.content || ""
      });
      alert("Template duplicated!");
      fetchTemplates();
    } catch (err: any) {
      console.error(err);
      alert("Failed to duplicate template");
    }
  };

  const activeTab = TEMPLATE_TABS.find(t => t.key === activeType)!;
  const Icon = activeTab.icon;

  return (
    <div className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Templates</h1>
          <p className="hr-page-sub">Create and manage reusable templates for job descriptions, questions, emails, and offer letters.</p>
        </div>
        <button className="hr-btn hr-btn-primary" onClick={() => setCreateModal(true)} id="create-template-btn">
          <Plus size={14} /> New Template
        </button>
      </div>

      {/* Template Type Tabs */}
      <div className="hr-tab-bar" style={{ flexWrap: "wrap" }}>
        {TEMPLATE_TABS.map(t => {
          const TIcon = t.icon;
          return (
            <button key={t.key} className={`hr-tab ${activeType === t.key ? "active" : ""}`} onClick={() => setActiveType(t.key)} id={`tmpl-tab-${t.key}-btn`}>
              <TIcon size={12} style={{ marginRight: 4 }} />{t.label}
              <span className="hr-tab-count" style={{ background: "rgba(15,23,42,0.06)", color: "var(--hr-slate)" }}>
                {templates.filter(x => x.type === t.key).length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="hr-filter-bar">
        <div className="hr-search-wrap" style={{ maxWidth: 320 }}>
          <Search size={14} className="hr-search-icon" />
          <input className="hr-input" style={{ paddingLeft: 36 }} placeholder={`Search ${activeTab.label.toLowerCase()}…`} value={search} onChange={e => setSearch(e.target.value)} id="templates-search" />
        </div>
        {search && <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setSearch("")}><X size={13} /></button>}
      </div>

      {/* Grid / Empty */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--hr-slate)" }}>Loading templates...</div>
      ) : filtered.length === 0 ? (
        <div className="hr-card">
          <div className="hr-empty">
            <div className="hr-empty-icon"><Icon size={22} /></div>
            <p className="hr-empty-title">No {activeTab.label.toLowerCase()} templates</p>
            <p className="hr-empty-desc">{activeTab.desc}. Create reusable templates to speed up your recruitment process.</p>
            <button className="hr-btn hr-btn-primary" style={{ marginTop: 16 }} onClick={() => setCreateModal(true)} id="empty-create-tmpl-btn">
              <Plus size={13} /> Create First Template
            </button>
          </div>
        </div>
      ) : (
        <div className="hr-grid-auto" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
          {filtered.map(t => (
            <div key={t.id} className="hr-card" style={{ cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(37,99,235,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={16} color="var(--hr-blue)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 3 }}>{t.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--hr-slate)" }}>Updated {t.updatedAt}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setEditModal(t)} id={`edit-tmpl-${t.id}-btn`}><Edit3 size={12} /> Edit</button>
                <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => handleDuplicate(t)} id={`dup-tmpl-${t.id}-btn`}><Copy size={12} /> Duplicate</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {createModal && (
        <div className="hr-modal-overlay">
          <div className="hr-modal">
            <div className="hr-modal-header">
              <div className="hr-modal-icon" style={{ background: "rgba(37,99,235,0.08)" }}><Icon size={20} color="var(--hr-blue)" /></div>
              <div style={{ flex: 1 }}>
                <div className="hr-modal-title">New {activeTab.label} Template</div>
              </div>
              <button className="hr-drawer-close" onClick={() => setCreateModal(false)}><X size={14} /></button>
            </div>
            <div className="hr-modal-body">
              <div className="hr-form-group" style={{ marginBottom: 14 }}>
                <label className="hr-form-label">Template Name</label>
                <input className="hr-input" placeholder="e.g. Senior Engineer JD" value={newName} onChange={e => setNewName(e.target.value)} id="new-tmpl-name-input" />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Content</label>
                <textarea className="hr-textarea" style={{ minHeight: 160 }} placeholder={`Start writing your ${activeTab.label.toLowerCase()} template…`} value={newContent} onChange={e => setNewContent(e.target.value)} id="new-tmpl-content-textarea" />
              </div>
            </div>
            <div className="hr-modal-footer">
              <button className="hr-btn hr-btn-secondary" onClick={() => setCreateModal(false)}>Cancel</button>
              <button className="hr-btn hr-btn-primary" onClick={handleCreate} disabled={!newName.trim()} id="save-tmpl-btn">Create Template</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div className="hr-modal-overlay">
          <div className="hr-modal">
            <div className="hr-modal-header">
              <div className="hr-modal-icon" style={{ background: "rgba(37,99,235,0.08)" }}><Edit3 size={20} color="var(--hr-blue)" /></div>
              <div style={{ flex: 1 }}><div className="hr-modal-title">Edit Template</div></div>
              <button className="hr-drawer-close" onClick={() => setEditModal(null)}><X size={14} /></button>
            </div>
            <div className="hr-modal-body">
              <div className="hr-form-group" style={{ marginBottom: 14 }}>
                <label className="hr-form-label">Template Name</label>
                <input className="hr-input" value={editModal.name}
                  onChange={e => setEditModal(prev => prev ? { ...prev, name: e.target.value } : null)} id="edit-tmpl-name-input" />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Content</label>
                <textarea
                  className="hr-textarea"
                  style={{ minHeight: 160 }}
                  placeholder="Edit template content…"
                  value={editModal.content || ""}
                  onChange={e => setEditModal(prev => prev ? { ...prev, content: e.target.value } : null)}
                  id="edit-tmpl-content-textarea"
                />
              </div>
            </div>
            <div className="hr-modal-footer">
              <button className="hr-btn hr-btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
              <button className="hr-btn hr-btn-primary" onClick={handleUpdate} id="update-tmpl-btn">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
