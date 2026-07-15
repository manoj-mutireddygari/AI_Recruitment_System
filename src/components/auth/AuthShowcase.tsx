import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { Sparkles, GraduationCap, Code, CheckCircle, TrendingUp, ChevronRight } from "lucide-react";

interface AuthShowcaseProps {
  role: "student" | "hr" | "admin";
  title: string;
  subtitle: string;
}

export default function AuthShowcase({ role, title, subtitle }: AuthShowcaseProps) {
  const graphicRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const context = gsap.context(() => {
      // General entry animation for titles
      gsap.fromTo(
        ".showcase-header > *",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power3.out" }
      );

      if (role === "student") {
        // Scanning beam loop
        gsap.fromTo(
          ".scanner-beam",
          { y: 0 },
          { y: 300, duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );

        // Resume card floating loop
        gsap.fromTo(
          ".showcase-resume-card",
          { y: 10, rotation: 1 },
          { y: -10, rotation: -1, duration: 3.5, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );

        // Ambient floaters staggered float loop
        const floaters = gsap.utils.toArray<HTMLElement>(".floating-showcase-card");
        floaters.forEach((floater, idx) => {
          gsap.fromTo(
            floater,
            { y: 8 },
            {
              y: -8,
              duration: 3 + idx * 0.5,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              delay: idx * 0.3,
            }
          );
        });
      } else if (role === "hr") {
        // Pulse background loops
        gsap.fromTo(
          ".hr-showcase-dashboard",
          { y: 6 },
          { y: -6, duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );

        // Stagger bar chart scale
        gsap.fromTo(
          ".hr-chart-bar",
          { scaleY: 0.3 },
          {
            scaleY: 1,
            duration: 1.5,
            stagger: 0.1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            transformOrigin: "bottom center",
          }
        );

        // Stagger list items entry
        gsap.fromTo(
          ".hr-pipeline-item",
          { opacity: 0.5, x: -5 },
          { opacity: 1, x: 0, duration: 1.2, stagger: 0.2, repeat: -1, yoyo: true, ease: "power1.inOut" }
        );
      } else if (role === "admin") {
        // Admin telemetry loop
        gsap.fromTo(
          ".admin-telemetry-progress",
          { width: "30%" },
          { width: "95%", duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );

        // Active node pulse
        gsap.fromTo(
          ".admin-node-dot",
          { opacity: 0.4 },
          { opacity: 1, duration: 1.2, repeat: -1, yoyo: true, ease: "power2.inOut", stagger: 0.35 }
        );

        // Audit log rolling text (mock active console feel)
        const logs = graphicRef.current?.querySelectorAll(".admin-audit-log p");
        if (logs) {
          gsap.fromTo(
            logs,
            { opacity: 0, x: -10 },
            { opacity: 0.9, x: 0, duration: 0.5, stagger: 1.5, repeat: -1, ease: "power2.out" }
          );
        }
      }
    }, graphicRef);

    return () => context.revert();
  }, [role]);

  return (
    <div ref={graphicRef} className="student-showcase-container" style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <Link to="/" className="auth-brand-logo">
          <img src="/elevate-main-logo.png" alt="Elevate Logo" />
        </Link>
        <div className="showcase-header">
          <h2>
            {title.split(" ").map((w, idx) => (
              <span key={idx}>
                {idx === title.split(" ").length - 1 ? <em>{w}</em> : `${w} `}
              </span>
            ))}
          </h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="showcase-graphic-area">
        {role === "student" && (
          <div className="student-showcase-container">
            <div className="scanner-beam" />
            <div className="showcase-resume-card">
              <div className="resume-glow" />
              <div className="resume-header">
                <div className="resume-avatar">AJ</div>
                <div className="resume-meta">
                  <strong>Alex Johnson</strong>
                  <span>Software Engineer · SF</span>
                </div>
              </div>
              <div className="resume-body">
                <div className="resume-line long" />
                <div className="resume-line medium" />
                <div className="resume-line short" />
                <div className="resume-tags">
                  <span className="resume-tag highlight">React</span>
                  <span className="resume-tag highlight">TypeScript</span>
                  <span className="resume-tag">Python</span>
                  <span className="resume-tag">ML Models</span>
                </div>
              </div>
              <div className="resume-score-badge">
                <span>AI Profile Signal</span>
                <strong>98%</strong>
              </div>
            </div>

            {/* Float items */}
            <div className="floating-showcase-card card-one">
              <div className="floating-icon blue">
                <GraduationCap size={14} />
              </div>
              <p>
                Education verified
                <strong>Stanford CS</strong>
              </p>
            </div>

            <div className="floating-showcase-card card-two">
              <div className="floating-icon violet">
                <Code size={14} />
              </div>
              <p>
                Top GitHub Contributor
                <strong>Level 5 signal</strong>
              </p>
            </div>

            <div className="floating-showcase-card card-three">
              <div className="floating-icon cyan">
                <CheckCircle size={14} />
              </div>
              <p>
                Decision Match
                <strong>Vercel & Figma</strong>
              </p>
            </div>
          </div>
        )}

        {role === "hr" && (
          <div className="hr-showcase-container">
            <div className="hr-showcase-dashboard">
              <div className="hr-dashboard-header">
                <span>RECRUITER WORKSPACE</span>
                <div className="hr-dashboard-badge">
                  <Sparkles size={11} /> decision intelligence
                </div>
              </div>
              <div className="hr-dashboard-grid">
                <div className="hr-dashboard-card">
                  <p>Quality of Hire</p>
                  <strong>94%</strong>
                  <span>
                    <TrendingUp size={11} /> +12.4%
                  </span>
                </div>
                <div className="hr-dashboard-card">
                  <p>Match Index</p>
                  <div className="hr-chart-bars">
                    <div className="hr-chart-bar" style={{ height: "45%" }} />
                    <div className="hr-chart-bar" style={{ height: "75%" }} />
                    <div className="hr-chart-bar" style={{ height: "60%" }} />
                    <div className="hr-chart-bar" style={{ height: "95%" }} />
                    <div className="hr-chart-bar" style={{ height: "80%" }} />
                  </div>
                </div>
              </div>
              <div className="hr-pipeline-list">
                <div className="hr-pipeline-item">
                  <div className="hr-pipeline-user">
                    <div className="hr-pipeline-avatar">SRSR</div>
                    <strong>Sofia Ramirez</strong>
                  </div>
                  <span className="hr-pipeline-score">98% Match</span>
                  <span className="hr-pipeline-stage">Interview</span>
                </div>
                <div className="hr-pipeline-item">
                  <div className="hr-pipeline-user">
                    <div className="hr-pipeline-avatar">LHLH</div>
                    <strong>Lucas Hughes</strong>
                  </div>
                  <span className="hr-pipeline-score">93% Match</span>
                  <span className="hr-pipeline-stage">Coding</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {role === "admin" && (
          <div className="admin-showcase-container">
            <div className="admin-telemetry-item">
              <div className="admin-telemetry-header">
                <span>SYSTEM COMPLIANCE</span>
                <strong>75% Secure</strong>
              </div>
              <div className="admin-telemetry-bar">
                <div className="admin-telemetry-progress" />
              </div>
            </div>
            
            <div className="admin-nodes-cluster">
              <div className="admin-node">
                <div className="admin-node-dot" />
                <span>Node 01</span>
              </div>
              <div className="admin-node-line" />
              <div className="admin-node pending">
                <div className="admin-node-dot" />
                <span>Node 02</span>
              </div>
              <div className="admin-node-line" />
              <div className="admin-node">
                <div className="admin-node-dot" />
                <span>Core API</span>
              </div>
            </div>

            <div className="admin-audit-log">
              <p><span>[OK]</span> Initialized encryption keys...</p>
              <p><span>[OK]</span> Compliance sync active.</p>
              <p className="warning"><span>[WARN]</span> Pending HR account approval.</p>
              <p><span>[OK]</span> Telemetry node 03 connected.</p>
            </div>
          </div>
        )}
      </div>

      <div className="showcase-footer">
        <p>© 2026 Elevate AI, Inc. All rights reserved. Secure enterprise session.</p>
      </div>
    </div>
  );
}
