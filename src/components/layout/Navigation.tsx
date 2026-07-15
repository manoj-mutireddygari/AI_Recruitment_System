import { ArrowUpRight, Menu, ChevronDown } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Click outside to close
  useEffect(() => {
    const clickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", clickOutside);
    return () => document.removeEventListener("mousedown", clickOutside);
  }, []);

  // Escape key to close
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // GSAP animation for dropdown panel opening/closing
  useEffect(() => {
    if (isOpen && panelRef.current) {
      // Entrance animation
      gsap.fromTo(
        panelRef.current,
        { scale: 0.88, opacity: 0, y: -10, filter: "blur(4px)" },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.45,
          ease: "elastic.out(1, 0.75)",
          overwrite: "auto",
        }
      );
      // Stagger items
      gsap.fromTo(
        panelRef.current.querySelectorAll(".dropdown-group"),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "power2.out", delay: 0.05 }
      );
    }
  }, [isOpen]);

  const toggleDropdown = () => setIsOpen((prev) => !prev);

  // Initialize magnetic hovers for newly rendered links in the dropdown panel
  useEffect(() => {
    if (!isOpen) return;
    const items = panelRef.current?.querySelectorAll<HTMLElement>(".magnetic");
    if (!items) return;

    const cleanup: Array<() => void> = [];
    items.forEach((element) => {
      const moveX = gsap.quickTo(element, "x", { duration: 0.3, ease: "power3.out" });
      const moveY = gsap.quickTo(element, "y", { duration: 0.3, ease: "power3.out" });
      
      const move = (event: PointerEvent) => {
        const bounds = element.getBoundingClientRect();
        moveX((event.clientX - bounds.left - bounds.width / 2) * 0.12);
        moveY((event.clientY - bounds.top - bounds.height / 2) * 0.12);
      };
      
      const reset = () => {
        moveX(0);
        moveY(0);
      };

      element.addEventListener("pointermove", move as any, { passive: true });
      element.addEventListener("pointerleave", reset);
      cleanup.push(() => {
        element.removeEventListener("pointermove", move as any);
        element.removeEventListener("pointerleave", reset);
      });
    });

    return () => cleanup.forEach((cb) => cb());
  }, [isOpen]);

  return (
    <header className={`nav-shell${scrolled ? " is-scrolled" : ""}`}>
      <Link className="brand" to="/" aria-label="Elevate home">
        <img src="/elevate-main-logo.png" alt="" />
      </Link>
      <nav aria-label="Primary navigation">
        <a href="#journey">Platform</a>
        <a href="#intelligence">Intelligence</a>
        <a href="#stories">Stories</a>
      </nav>

      {/* Start Building Dropdown */}
      <div className="nav-dropdown-wrapper" ref={dropdownRef}>
        <button
          className="nav-cta magnetic dropdown-trigger"
          onClick={toggleDropdown}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          Start Building <ChevronDown size={14} className={`dropdown-chevron ${isOpen ? "is-open" : ""}`} />
        </button>

        {isOpen && (
          <div className="dropdown-panel glass-card" ref={panelRef} role="menu">
            <div className="dropdown-arrow" />
            <div className="dropdown-content">
              <div className="dropdown-group" role="none">
                <span className="group-title">Student Portal</span>
                <div className="group-links">
                  <Link to="/student-login" role="menuitem" className="dropdown-link magnetic" onClick={() => setIsOpen(false)}>
                    <span>Login</span>
                    <small>Access your AI career profile</small>
                  </Link>
                </div>
              </div>
              <div className="dropdown-divider" />
              <div className="dropdown-group" role="none">
                <span className="group-title">HR Portal</span>
                <div className="group-links">
                  <Link to="/hr-login" role="menuitem" className="dropdown-link magnetic" onClick={() => setIsOpen(false)}>
                    <span>Login</span>
                    <small>Access recruiter workspace</small>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <button className="nav-menu" aria-label="Open navigation">
        <Menu size={20} />
      </button>
    </header>
  );
}
