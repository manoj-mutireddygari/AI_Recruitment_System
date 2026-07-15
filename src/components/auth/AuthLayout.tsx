import React, { ReactNode, useEffect, useRef } from "react";
import AuthShowcase from "./AuthShowcase";
import { gsap } from "gsap";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  role: "student" | "hr" | "admin";
  wide?: boolean;
}

export default function AuthLayout({ children, title, subtitle, role, wide = false }: AuthLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Generate background floating particles
    const pContainer = particlesRef.current;
    if (pContainer) {
      const pCount = 15;
      pContainer.innerHTML = "";
      for (let i = 0; i < pCount; i++) {
        const particle = document.createElement("div");
        particle.className = "auth-particle";
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.transform = `scale(${Math.random() * 1.5 + 0.5})`;
        pContainer.appendChild(particle);
      }

      // Animate particles using slow drifts
      gsap.to(pContainer.querySelectorAll(".auth-particle"), {
        x: "random(-120, 120)",
        y: "random(-120, 120)",
        opacity: "random(0.08, 0.35)",
        duration: "random(14, 28)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: {
          amount: 2,
        }
      });
    }

    // GSAP Card Entry Animation
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.94, y: 30, rotationX: -10 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          rotationX: 0,
          duration: 1.1,
          ease: "elastic.out(1, 0.75)",
          delay: 0.1,
        }
      );
    }

    // 3D Tilt Effect on mouse movement
    const cardEl = cardRef.current;
    if (cardEl) {
      const rotateX = gsap.quickTo(cardEl, "rotationX", { duration: 0.4, ease: "power3.out" });
      const rotateY = gsap.quickTo(cardEl, "rotationY", { duration: 0.4, ease: "power3.out" });

      const handlePointerMove = (e: PointerEvent) => {
        const bounds = cardEl.getBoundingClientRect();
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        const xPercent = (e.clientX - centerX) / (bounds.width / 2);
        const yPercent = (e.clientY - centerY) / (bounds.height / 2);
        
        rotateX(-yPercent * 8); // Tilt up to 8 degrees vertically
        rotateY(xPercent * 8);  // Tilt up to 8 degrees horizontally
      };

      const handlePointerLeave = () => {
        rotateX(0);
        rotateY(0);
      };

      cardEl.addEventListener("pointermove", handlePointerMove);
      cardEl.addEventListener("pointerleave", handlePointerLeave);

      return () => {
        cardEl.removeEventListener("pointermove", handlePointerMove);
        cardEl.removeEventListener("pointerleave", handlePointerLeave);
      };
    }
  }, []);

  return (
    <div className={`auth-page-container ${role}-auth`} ref={containerRef}>
      {/* Background elements */}
      <div className="auth-mesh-bg" aria-hidden="true" />
      <div className="auth-particles-layer" ref={particlesRef} aria-hidden="true" />
      
      {/* Left panel - Showcase */}
      <div className="auth-left-panel">
        <AuthShowcase role={role} title={title} subtitle={subtitle} />
      </div>

      {/* Right panel - Auth card */}
      <div className="auth-right-panel">
        <div className={`auth-card-container ${wide ? "wide" : ""}`} ref={cardRef}>
          <div className="auth-card">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
