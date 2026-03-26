import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Shield, Users } from "lucide-react";

const HeroSection = () => {
  const stats = [
    { value: "50K+", label: "Active Members" },
    { value: "KES 2.5B", label: "Total Savings" },
    { value: "98%", label: "Loan Approval Rate" },
    { value: "15+", label: "Years of Trust" },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-gradient-hero">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/80 backdrop-blur-sm rounded-full border border-border/50 shadow-sm mb-8 animate-fade-in">
            <Shield className="w-4 h-4 text-success" />
            <span className="text-sm font-medium text-muted-foreground">
              Trusted by 50,000+ members nationwide
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6 animate-slide-up">
            Your Partner in
            <span className="block text-gradient">Financial Growth</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            Join Silverstone SACCO and unlock affordable loans, competitive savings rates, 
            and a community committed to your financial prosperity.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <Link to="/register">
              <Button variant="hero" size="xl">
                Become a Member
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="hero-outline" size="xl">
                Member Portal
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center p-4 bg-card/60 backdrop-blur-sm rounded-xl border border-border/50 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="font-display text-2xl md:text-3xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Elements */}
        <div className="hidden lg:block absolute top-32 left-8 animate-float">
          <div className="p-4 bg-card rounded-2xl shadow-lg border border-border/50">
            <TrendingUp className="w-8 h-8 text-success" />
          </div>
        </div>
        <div className="hidden lg:block absolute bottom-32 right-8 animate-float" style={{ animationDelay: "1s" }}>
          <div className="p-4 bg-card rounded-2xl shadow-lg border border-border/50">
            <Users className="w-8 h-8 text-primary" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
