import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Cursor } from "../../components/layout/Cursor";
import { Footer } from "../../components/layout/Footer";
import { Navigation } from "../../components/layout/Navigation";
import { useElevateAnimations } from "../../hooks/useElevateAnimations";
import { useAuth } from "../../hooks/useAuth";
import { Analytics } from "../../sections/Analytics";
import { Assessment } from "../../sections/Assessment";
import { Hero } from "../../sections/Hero";
import { HiringLoop } from "../../sections/HiringLoop";
import { Intelligence } from "../../sections/Intelligence";
import { Interview } from "../../sections/Interview";
import { Journey } from "../../sections/Journey";
import { Stories } from "../../sections/Stories";
import { Universe } from "../../sections/Universe";

export default function LandingPage() {
  useElevateAnimations();
  const { currentUser, userProfile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && currentUser && userProfile) {
      if (userProfile.role === "admin") navigate("/admin/dashboard");
      else if (userProfile.role === "hr") navigate("/hr/dashboard");
      else if (userProfile.role === "student") navigate("/student/dashboard");
    }
  }, [currentUser, userProfile, loading, navigate]);

  return (
    <>
      <Cursor />
      <Navigation />
      <main>
        <Hero />
        <Journey />
        <Intelligence />
        <Assessment />
        <HiringLoop />
        <Interview />
        <Analytics />
        <Stories />
        <Universe />
      </main>
      <Footer />
    </>
  );
}
