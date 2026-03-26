import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, CreditCard, CheckCircle, Bell, AlertTriangle, Megaphone } from "lucide-react";

type NotificationType = "info" | "success" | "warning" | "error";
type NotificationCategory = "general" | "loan" | "savings" | "payment";

interface NotificationTemplate {
  id: string;
  name: string;
  icon: React.ReactNode;
  title: string;
  message: string;
  type: NotificationType;
  category: NotificationCategory;
  actionUrl?: string;
}

const templates: NotificationTemplate[] = [
  {
    id: "payment-reminder",
    name: "Payment Reminder",
    icon: <CreditCard className="w-4 h-4" />,
    title: "Payment Reminder",
    message: "Your loan payment is due soon. Please ensure sufficient funds in your account to avoid late fees.",
    type: "warning",
    category: "payment",
    actionUrl: "/dashboard/loans",
  },
  {
    id: "payment-overdue",
    name: "Payment Overdue",
    icon: <AlertTriangle className="w-4 h-4" />,
    title: "Payment Overdue Notice",
    message: "Your loan payment is overdue. Please make the payment as soon as possible to avoid additional penalties.",
    type: "error",
    category: "payment",
    actionUrl: "/dashboard/loans",
  },
  {
    id: "loan-approved",
    name: "Loan Approved",
    icon: <CheckCircle className="w-4 h-4" />,
    title: "Loan Application Approved!",
    message: "Congratulations! Your loan application has been approved. The funds will be disbursed to your account shortly.",
    type: "success",
    category: "loan",
    actionUrl: "/dashboard/loans",
  },
  {
    id: "loan-disbursed",
    name: "Loan Disbursed",
    icon: <CheckCircle className="w-4 h-4" />,
    title: "Loan Disbursement Complete",
    message: "Your loan has been successfully disbursed to your account. Thank you for choosing our services.",
    type: "success",
    category: "loan",
    actionUrl: "/dashboard/loans",
  },
  {
    id: "savings-milestone",
    name: "Savings Milestone",
    icon: <Bell className="w-4 h-4" />,
    title: "Savings Milestone Reached!",
    message: "Congratulations! You've reached a savings milestone. Keep up the great work towards your financial goals.",
    type: "success",
    category: "savings",
    actionUrl: "/dashboard/savings",
  },
  {
    id: "general-announcement",
    name: "General Announcement",
    icon: <Megaphone className="w-4 h-4" />,
    title: "Important Announcement",
    message: "We have an important update to share with you. Please check your dashboard for more details.",
    type: "info",
    category: "general",
  },
  {
    id: "system-maintenance",
    name: "System Maintenance",
    icon: <AlertTriangle className="w-4 h-4" />,
    title: "Scheduled System Maintenance",
    message: "Our system will undergo scheduled maintenance. Some services may be temporarily unavailable during this period.",
    type: "warning",
    category: "general",
  },
  {
    id: "welcome-message",
    name: "Welcome Message",
    icon: <Bell className="w-4 h-4" />,
    title: "Welcome to Silverstone SACCO!",
    message: "Welcome to our community! We're excited to have you as a member. Explore your dashboard to get started.",
    type: "info",
    category: "general",
    actionUrl: "/dashboard",
  },
];

interface NotificationTemplatesProps {
  onSelectTemplate: (template: {
    title: string;
    message: string;
    type: NotificationType;
    category: NotificationCategory;
    actionUrl: string;
  }) => void;
}

const NotificationTemplates = ({ onSelectTemplate }: NotificationTemplatesProps) => {
  const handleSelect = (template: NotificationTemplate) => {
    onSelectTemplate({
      title: template.title,
      message: template.message,
      type: template.type,
      category: template.category,
      actionUrl: template.actionUrl || "",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Quick Templates
        </CardTitle>
        <CardDescription>
          Select a template to quickly compose a notification
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2">
          {templates.map((template) => (
            <Button
              key={template.id}
              variant="outline"
              className="justify-start h-auto py-3 px-4"
              onClick={() => handleSelect(template)}
            >
              <div className="flex items-center gap-3 w-full">
                <div
                  className={`p-2 rounded-lg ${
                    template.type === "info"
                      ? "bg-blue-100 text-blue-600"
                      : template.type === "success"
                      ? "bg-green-100 text-green-600"
                      : template.type === "warning"
                      ? "bg-yellow-100 text-yellow-600"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {template.icon}
                </div>
                <div className="text-left">
                  <p className="font-medium text-sm">{template.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {template.category} • {template.type}
                  </p>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationTemplates;
