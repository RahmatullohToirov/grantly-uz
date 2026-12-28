import SampleMatch from "./SampleMatch";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroIllustration from "@/assets/hero-illustration.jpg";
import SignUpModal from "@/components/auth/SignUpModal";

const HeroSection = () => {
  return (
    <section className="relative min-h-[calc(100svh-5rem)] flex items-center bg-gradient-hero overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-lighter/5 via-transparent to-secondary-lighter/5"></div>
      <div className="absolute top-20 right-10 w-32 h-32 bg-primary-lighter/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-48 h-48 bg-secondary-lighter/10 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-6 py-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                Find scholarships.<br />
                <span className="bg-gradient-primary bg-clip-text text-transparent">Check the fit.</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-xl">
                Compare requirements with your profile, see what needs a closer look, and track applications in one place.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <SignUpModal>
                <Button variant="hero" size="xl" className="group">
                  Get Started Free
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Button>
              </SignUpModal>
              <SampleMatch />
            </div>
            <p className="text-sm text-muted-foreground">Try the example without an account. No personal information required.</p>
          </div>

          {/* Illustration */}
          <div className="relative animate-slide-up">
            <div className="relative z-10">
              <img
                src={heroIllustration}
                alt="Student achieving scholarship success"
                className="w-full h-auto rounded-2xl shadow-card animate-float"
              />
            </div>
            
            {/* Floating elements */}
            <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-primary rounded-2xl shadow-soft animate-float" style={{ animationDelay: '1s' }}></div>
            <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-secondary rounded-xl shadow-soft animate-float" style={{ animationDelay: '2s' }}></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;