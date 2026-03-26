import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  PiggyBank, 
  CreditCard, 
  FileText, 
  Settings, 
  HelpCircle,
  Shield,
  LogOut,
  TrendingUp,
  Bell,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/useNotifications";

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Savings", icon: PiggyBank, href: "/dashboard/savings" },
  { label: "Loans", icon: CreditCard, href: "/dashboard/loans" },
  { label: "Shares", icon: TrendingUp, href: "/dashboard/shares" },
  { label: "Transactions", icon: FileText, href: "/dashboard/transactions" },
];

interface DashboardSidebarProps {
  onClose?: () => void;
}

const DashboardSidebar = ({ onClose }: DashboardSidebarProps) => {
  const location = useLocation();
  const { unreadCount } = useNotifications();

  const secondaryNavItems: NavItem[] = [
    { label: "Notifications", icon: Bell, href: "/dashboard/notifications", badge: unreadCount > 0 ? unreadCount : undefined },
    { label: "My Profile", icon: Users, href: "/dashboard/profile" },
    { label: "Admin Portal", icon: Shield, href: "/admin" },
    { label: "Settings", icon: Settings, href: "/dashboard/settings" },
    { label: "Help & Support", icon: HelpCircle, href: "/dashboard/support" },
  ];

  const NavLink = ({ item }: { item: NavItem }) => {
    const isActive = location.pathname === item.href;
    
    return (
      <Link
        to={item.href}
        onClick={onClose}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
          isActive 
            ? "bg-sidebar-accent text-sidebar-accent-foreground" 
            : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        )}
      >
        <item.icon className="w-5 h-5" />
        <span className="flex-1">{item.label}</span>
        {item.badge !== undefined && (
          <span className="px-2 py-0.5 text-xs font-semibold bg-success text-success-foreground rounded-full">
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border flex flex-col z-40">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg leading-tight text-sidebar-foreground">
              Silverstone
            </span>
            <span className="text-xs text-sidebar-foreground/50 -mt-0.5">SACCO Bank</span>
          </div>
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="mb-6">
          <p className="px-4 text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider mb-2">
            Main Menu
          </p>
          {mainNavItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>

        <div>
          <p className="px-4 text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider mb-2">
            Other
          </p>
          {secondaryNavItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 p-3 bg-sidebar-accent/50 rounded-lg">
          <div className="w-10 h-10 bg-sidebar-accent rounded-full flex items-center justify-center">
            <Users className="w-5 h-5 text-sidebar-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-sidebar-foreground truncate">John Kamau</p>
            <p className="text-xs text-sidebar-foreground/50 truncate">Member #12345</p>
          </div>
          <button className="p-2 text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
