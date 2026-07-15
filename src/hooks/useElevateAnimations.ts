import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { SplitText } from "gsap/SplitText";
import { journeyStages } from "../constants/journey";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, SplitText);

export function useElevateAnimations() {
  useLayoutEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const cleanupCallbacks: Array<() => void> = [];
    const splitInstances: SplitText[] = [];

    const context = gsap.context(() => {
      const mm = gsap.matchMedia();
      const cards = gsap.utils.toArray<HTMLElement>(".journey-card");
      const primaryTitle = new SplitText(".hero-title-primary", { type: "chars", charsClass: "hero-char" });
      splitInstances.push(primaryTitle);

      gsap.from(".nav-shell", { y: -100, autoAlpha: 0, duration: 1.2, ease: "elastic.out(1, 0.7)", delay: 0.2 });
      gsap.from(".hero-badge, .hero-subtitle, .hero-actions, .hero-stats", { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: 0.08 });
      gsap.from(primaryTitle.chars, { yPercent: 45, rotationX: -90, transformOrigin: "50% 50% -70px", autoAlpha: 0, duration: 1.2, stagger: 0.035, ease: "expo.out", delay: 0.26 });
      gsap.from(".hero-title-elevated", { yPercent: 100, autoAlpha: 0, duration: 1.3, ease: "power4.out", delay: 0.5 });
      gsap.to(".hero-title-elevated", { filter: "drop-shadow(0 0 16px rgba(37,99,235,0.55))", duration: 1.5, ease: "power2.out", delay: 1.2 });
      gsap.to(".hero-title-glow", { autoAlpha: 0.85, scale: 1, duration: 1.2, ease: "power2.out", delay: 1.05 });
      gsap.from(".network-nodes circle", { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%", duration: 1.2, stagger: 0.035, ease: "back.out(1.7)", delay: 0.4 });
      gsap.to(".orbital-sphere", { rotate: 360, duration: 42, repeat: -1, ease: "none" });
      gsap.to(".neural-core", { rotate: -360, duration: 65, repeat: -1, ease: "none" });

      // Hardware Acceleration for the Cards (The Lag-Killer)
      gsap.set([".showcase-surface", ".showcase-resume", ".showcase-note"], { force3D: true });

      // Hero showcase cards staggered assembly & floating loop
      const heroCardsTl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.3 });
      heroCardsTl
        .fromTo(".showcase-surface", 
          { y: 40, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1 }
        )
        .fromTo(".showcase-resume",
          { x: 40, y: -20, rotation: 0, autoAlpha: 0 },
          { x: 0, y: 0, rotation: 7, autoAlpha: 1, duration: 1 },
          "-=0.6" 
        )
        .fromTo(".showcase-note",
          { x: 40, y: 30, scale: 0.85, autoAlpha: 0 },
          { x: 15, y: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(1.2)" },
          "-=0.6"
        )
        .call(() => {
          gsap.to(".showcase-resume", {
            y: -12,
            rotation: 8, 
            duration: 4,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut"
          });
          gsap.to(".showcase-note", {
            y: 10, 
            x: 18, 
            duration: 3.5,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
            delay: 0.4
          });
        });

      const network = document.querySelector<SVGElement>(".hero-network");
      const mesh = document.querySelector<HTMLElement>(".hero-mesh");
      const showcase = document.querySelector<HTMLElement>(".hero-showcase");
      if (network && mesh && showcase) {
        const networkX = gsap.quickTo(network, "x", { duration: 0.9, ease: "power3.out" });
        const networkY = gsap.quickTo(network, "y", { duration: 0.9, ease: "power3.out" });
        const meshX = gsap.quickTo(mesh, "x", { duration: 1.3, ease: "power3.out" });
        const meshY = gsap.quickTo(mesh, "y", { duration: 1.3, ease: "power3.out" });
        const showcaseX = gsap.quickTo(showcase, "x", { duration: 0.9, ease: "power3.out" });
        const showcaseY = gsap.quickTo(showcase, "y", { duration: 0.9, ease: "power3.out" });
        const moveNetwork = (event: PointerEvent) => {
          const x = (event.clientX / window.innerWidth - 0.5) * 32;
          const y = (event.clientY / window.innerHeight - 0.5) * 24;
          networkX(x); networkY(y); meshX(-x * 1.6); meshY(-y * 1.6); showcaseX(x * 0.22); showcaseY(y * 0.22);
        };
        window.addEventListener("pointermove", moveNetwork, { passive: true });
        cleanupCallbacks.push(() => window.removeEventListener("pointermove", moveNetwork));
      }

      gsap.utils.toArray<HTMLElement>(".magnetic").forEach((element) => {
        const moveX = gsap.quickTo(element, "x", { duration: 0.35, ease: "power3.out" });
        const moveY = gsap.quickTo(element, "y", { duration: 0.35, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          const bounds = element.getBoundingClientRect();
          moveX((event.clientX - bounds.left - bounds.width / 2) * 0.16);
          moveY((event.clientY - bounds.top - bounds.height / 2) * 0.16);
        };
        const reset = () => { moveX(0); moveY(0); };
        const ripple = () => { element.classList.remove("ripple-active"); requestAnimationFrame(() => element.classList.add("ripple-active")); };
        element.addEventListener("pointermove", move, { passive: true });
        element.addEventListener("pointerleave", reset);
        element.addEventListener("click", ripple);
        cleanupCallbacks.push(() => { element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", reset); element.removeEventListener("click", ripple); });
      });

      gsap.utils.toArray<HTMLElement>(".tilt-card, .dashboard, .meeting-window, .assessment-console").forEach((element) => {
        const rotateX = gsap.quickTo(element, "rotationX", { duration: 0.35, ease: "power3.out" });
        const rotateY = gsap.quickTo(element, "rotationY", { duration: 0.35, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          const bounds = element.getBoundingClientRect();
          rotateX((bounds.height / 2 - (event.clientY - bounds.top)) * 0.018);
          rotateY(((event.clientX - bounds.left) - bounds.width / 2) * 0.018);
        };
        const reset = () => { rotateX(0); rotateY(0); };
        element.addEventListener("pointermove", move, { passive: true });
        element.addEventListener("pointerleave", reset);
        cleanupCallbacks.push(() => { element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", reset); });
      });

      mm.add("(min-width: 768px)", () => {
        const heroTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
          },
        });
        heroTimeline
          .to(".hero-copy", { autoAlpha: 0, scale: 0.94, y: -40, ease: "none" }, 0)
          .to(".hero-logo", { scale: 0.38, y: -230, ease: "power2.inOut" }, 0.08)
          .to(".ring-half-left", { xPercent: -105, rotate: -12, ease: "power3.inOut" }, 0.16)
          .to(".ring-half-right", { xPercent: 105, rotate: 12, ease: "power3.inOut" }, 0.16)
          .to(".hero-beam", { scaleY: 1, autoAlpha: 1, ease: "power2.out" }, 0.28)
          .to(".hero-scroll-cue", { autoAlpha: 0, y: 16 }, 0.06);

      });

      // One pinned timeline keeps every journey card in the same uninterrupted scroll story.
      const journeyIndex = document.querySelector<HTMLElement>("[data-journey-stage-index]");
      const journeyTitle = document.querySelector<HTMLElement>("[data-journey-stage-title]");
      const journeyDescription = document.querySelector<HTMLElement>("[data-journey-stage-description]");
      const journeyRing = document.querySelector<SVGCircleElement>(".journey-progress-ring");
      const journeySteps = gsap.utils.toArray<HTMLElement>("[data-stage-step]");
      let activeJourneyStage = -1;
      const updateJourneyStage = () => {
        const time = journeyTimeline.time();
        const duration = journeyTimeline.duration();
        const progress = duration > 0 ? time / duration : 0;
        
        // Each card takes 1.08 units in the timeline. Find which index is current.
        const index = Math.min(cards.length - 1, Math.floor(time / 1.08));
        
        if (journeyRing) journeyRing.style.strokeDashoffset = `${327 - progress * 327}`;
        if (index === activeJourneyStage) return;
        activeJourneyStage = index;
        const stage = journeyStages[index];
        if (stage) {
          if (journeyIndex) journeyIndex.textContent = stage.index;
          if (journeyTitle) journeyTitle.textContent = stage.title;
          if (journeyDescription) journeyDescription.textContent = stage.description;
          journeySteps.forEach((step, stepIndex) => step.classList.toggle("is-active", stepIndex === index));
          gsap.fromTo(".journey-stage-panel h3, .journey-stage-description", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.05, overwrite: true, ease: "power2.out" });
        }
      };
      const journeyTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".journey-flow",
          start: "top top",
          end: () => `+=${cards.length * 780}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          updateJourneyStage();
        }
      });

      gsap.set(cards, { autoAlpha: 0, scale: 0.4, willChange: "transform,opacity" });
      gsap.set(".journey-card-subtitle, .journey-card-description", { y: 16, autoAlpha: 0 });
      gsap.set(".journey-arc-glow", { autoAlpha: 0.08 });
      updateJourneyStage();
      journeyTimeline.to(".journey-path-signal", { motionPath: { path: "#journey-path-line", align: "#journey-path-line", alignOrigin: [0.5, 0.5] }, duration: cards.length * 1.08 + 0.8, ease: "none" }, 0);

      cards.forEach((card, index) => {
        const start = index * 1.08;
        const detail = card.querySelectorAll<HTMLElement>(".journey-card-subtitle, .journey-card-description");
        
        gsap.set(card, {
          x: index % 2 === 0 ? -120 : 120,
        });

        journeyTimeline
          .to(card, { x: 0, scale: 1, autoAlpha: 1, duration: 0.65, ease: "back.out(1.2)" }, start)
          .to(detail, { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.05, ease: "power2.out" }, start + 0.2)
          .to(".journey-arc-glow", { autoAlpha: 0.9, duration: 0.3, ease: "power2.out" }, start + 0.2)
          .to(card, { x: index % 2 === 0 ? 120 : -120, scale: 0.4, autoAlpha: 0, duration: 0.65, ease: "power2.in" }, start + 0.92)
          .to(".journey-arc-glow", { autoAlpha: 0.08, duration: 0.45, ease: "power2.inOut" }, start + 1.1);
      });

      // 1. Concentric circles draw-in & stops elastic stagger
      const loopsTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".hiring-loop",
          start: "top 80%",
          once: true
        }
      });
      loopsTimeline.fromTo(".track-circle",
        { strokeDashoffset: (i, target: any) => target.getTotalLength ? target.getTotalLength() : 1600, strokeDasharray: (i, target: any) => target.getTotalLength ? target.getTotalLength() : 1600 },
        { strokeDashoffset: 0, duration: 1.5, stagger: 0.2, ease: "power2.out" }
      );
      loopsTimeline.from(".loop-stop", {
        scale: 0,
        autoAlpha: 0,
        duration: 1.0,
        stagger: 0.1,
        ease: "elastic.out(1, 0.3)"
      }, "-=0.8");

      // 2. Analytics Bars scaleY sequential bounce
      gsap.from(".bars i", {
        scaleY: 0,
        transformOrigin: "bottom center",
        duration: 1.1,
        stagger: 0.08,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: ".bars",
          start: "top 85%",
          once: true
        }
      });

      // 3. Interview Connector SVG drawing & bubble slide-ins
      gsap.set(".meeting-person.candidate", { x: -40, autoAlpha: 0, scale: 0.85 });
      gsap.set(".meeting-person.interviewer", { x: 40, autoAlpha: 0, scale: 0.85 });
      gsap.set(".meeting-ai", { autoAlpha: 0, scale: 0.85 });

      const interviewTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".meeting-window",
          start: "top 80%",
          once: true
        }
      });
      interviewTimeline
        .to(".meeting-person.candidate, .meeting-person.interviewer", {
          x: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out"
        })
        .to(".meeting-ai", {
          autoAlpha: 1,
          scale: 1,
          duration: 0.8,
          ease: "power2.out"
        }, "-=0.6")
        .fromTo(".connector-path",
          { strokeDashoffset: (i, target: any) => target.getTotalLength ? target.getTotalLength() : 600, strokeDasharray: (i, target: any) => target.getTotalLength ? target.getTotalLength() : 600, autoAlpha: 1 },
          { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" },
          "-=0.3"
        )
        .to(".candidate-bubble", { autoAlpha: 1, scale: 1, x: 0, duration: 0.6, ease: "back.out(1.2)" }, "-=0.2")
        .to(".interviewer-bubble", { autoAlpha: 1, scale: 1, x: 0, duration: 0.6, ease: "back.out(1.2)" }, "-=0.4");

      // 4. Testimonial Marquee slow down & card hover scale
      const storyTrack = document.querySelector<HTMLElement>(".stories-track");
      const marquee = storyTrack ? gsap.to(storyTrack, { xPercent: -50, duration: 38, ease: "none", repeat: -1 }) : null;
      const marqueeContainer = document.querySelector<HTMLElement>(".story-marquee");
      if (marquee && marqueeContainer) {
        const slow = () => gsap.to(marquee, { timeScale: 0.2, duration: 0.5, overwrite: true });
        const resume = () => gsap.to(marquee, { timeScale: 1, duration: 0.5, overwrite: true });
        marqueeContainer.addEventListener("pointerenter", slow);
        marqueeContainer.addEventListener("pointerleave", resume);
        cleanupCallbacks.push(() => {
          marqueeContainer.removeEventListener("pointerenter", slow);
          marqueeContainer.removeEventListener("pointerleave", resume);
          marquee.kill();
        });
      }

      gsap.utils.toArray<HTMLElement>(".story-card").forEach((card) => {
        const hoverCard = () => gsap.to(card, { scale: 1.05, duration: 0.35, ease: "power2.out", overwrite: "auto" });
        const leaveCard = () => gsap.to(card, { scale: 1.0, duration: 0.35, ease: "power2.out", overwrite: "auto" });
        card.addEventListener("pointerenter", hoverCard);
        card.addEventListener("pointerleave", leaveCard);
        cleanupCallbacks.push(() => {
          card.removeEventListener("pointerenter", hoverCard);
          card.removeEventListener("pointerleave", leaveCard);
        });
      });

      // 5. Universe background particles drift randomization
      gsap.utils.toArray<HTMLElement>(".universe-network i").forEach((particle) => {
        gsap.to(particle, {
          x: "random(-100, 100)",
          y: "random(-100, 100)",
          opacity: "random(0.2, 0.9)",
          scale: "random(0.5, 2.0)",
          duration: "random(12, 24)",
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      });

      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.from(element, {
          y: 42,
          autoAlpha: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 84%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((element) => {
        const target = Number(element.dataset.count);
        const state = { value: 0 };
        gsap.to(state, {
          value: target,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 85%", once: true },
          onUpdate: () => { element.textContent = Math.round(state.value).toString(); },
        });
      });
    });

    return () => { cleanupCallbacks.forEach((cleanup) => cleanup()); context.revert(); splitInstances.forEach((split) => split.revert()); };
  }, []);
}
