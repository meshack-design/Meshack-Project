import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";

const CTASection = () => {
  const benefits = [
    "No hidden fees or charges",
    "Same-day loan processing",
    "24/7 customer support",
    "Free financial advisory",
  ];

  return (
    <section id="cta" className="py-20 md:py-28 bg-gradient-primary text-primary-foreground relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-foreground/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary-foreground/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                Start Your Financial Journey Today
              </h2>
              <p className="text-primary-foreground/80 text-lg mb-8">
                Join thousands of members who have transformed their financial future 
                with Silverstone SACCO. It only takes 5 minutes to get started.
              </p>
              <ul className="space-y-3 mb-8">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                    <span className="text-primary-foreground/90">{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button 
                    variant="secondary" 
                    size="lg" 
                    className="w-full sm:w-auto bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  >
                    Open an Account
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="w-full sm:w-auto border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                  >
                    Contact Us
                  </Button>
                </Link>
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-card/10 backdrop-blur-sm rounded-3xl p-8 border border-primary-foreground/10">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center p-4">
                  <div className="font-display text-4xl font-bold mb-1">12%</div>
                  <div className="text-sm text-primary-foreground/70">Interest on Savings</div>
                </div>
                <div className="text-center p-4">
                  <div className="font-display text-4xl font-bold mb-1">1%</div>
                  <div className="text-sm text-primary-foreground/70">Loan Interest Rate</div>
                </div>
                <div className="text-center p-4">
                  <div className="font-display text-4xl font-bold mb-1">3x</div>
                  <div className="text-sm text-primary-foreground/70">Loan to Savings Ratio</div>
                </div>
                <div className="text-center p-4">
                  <div className="font-display text-4xl font-bold mb-1">24h</div>
                  <div className="text-sm text-primary-foreground/70">Loan Disbursement</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
