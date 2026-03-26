import { 
  PiggyBank, 
  CreditCard, 
  TrendingUp, 
  Shield, 
  Smartphone,
  BarChart3,
  Users,
  Bell
} from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: PiggyBank,
      title: "Smart Savings",
      description: "Grow your wealth with competitive interest rates and flexible savings plans tailored to your goals.",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: CreditCard,
      title: "Affordable Loans",
      description: "Access quick loans at member-friendly rates. Emergency, development, and education loans available.",
      color: "text-info",
      bgColor: "bg-info/10",
    },
    {
      icon: TrendingUp,
      title: "Share Capital & Dividends",
      description: "Build equity through share contributions and earn attractive annual dividends on your investment.",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      icon: Shield,
      title: "Secure Banking",
      description: "Bank-grade security protects your savings with encrypted transactions and real-time monitoring.",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      icon: Smartphone,
      title: "Mobile Banking",
      description: "Manage your account anywhere with our mobile app. Check balances, transfer funds, apply for loans.",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: BarChart3,
      title: "Financial Reports",
      description: "Access detailed statements, transaction history, and personalized financial insights anytime.",
      color: "text-info",
      bgColor: "bg-info/10",
    },
    {
      icon: Users,
      title: "Community Power",
      description: "Join a cooperative of 50,000+ members pooling resources for mutual financial empowerment.",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Stay informed with SMS and email alerts for transactions, loan updates, and important announcements.",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

  return (
    <section id="features" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-4">
            Why Choose Us
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Everything You Need to Thrive
          </h2>
          <p className="text-muted-foreground text-lg">
            Comprehensive SACCO services designed for your financial success
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-border transition-all duration-300"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-12 h-12 ${feature.bgColor} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
