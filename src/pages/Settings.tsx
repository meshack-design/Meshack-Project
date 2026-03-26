import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, MessageSquare, Loader2, Monitor, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { useNotifications } from "@/hooks/useNotifications";

const Settings = () => {
  const { settings, isLoading, upsertSettings } = useNotificationSettings();
  const { pushPermission, isPushSupported, requestPushPermission } = useNotifications();
  
  const [emailTransactions, setEmailTransactions] = useState(true);
  const [emailLoanApprovals, setEmailLoanApprovals] = useState(true);
  const [emailPaymentReminders, setEmailPaymentReminders] = useState(true);
  const [smsTransactions, setSmsTransactions] = useState(false);
  const [smsLoanApprovals, setSmsLoanApprovals] = useState(false);
  const [smsPaymentReminders, setSmsPaymentReminders] = useState(false);
  const [requestingPush, setRequestingPush] = useState(false);

  useEffect(() => {
    if (settings) {
      setEmailTransactions(settings.email_transactions);
      setEmailLoanApprovals(settings.email_loan_approvals);
      setEmailPaymentReminders(settings.email_payment_reminders);
      setSmsTransactions(settings.sms_transactions);
      setSmsLoanApprovals(settings.sms_loan_approvals);
      setSmsPaymentReminders(settings.sms_payment_reminders);
    }
  }, [settings]);

  const handleSave = () => {
    upsertSettings.mutate({
      email_transactions: emailTransactions,
      email_loan_approvals: emailLoanApprovals,
      email_payment_reminders: emailPaymentReminders,
      sms_transactions: smsTransactions,
      sms_loan_approvals: smsLoanApprovals,
      sms_payment_reminders: smsPaymentReminders,
    });
  };

  const handleEnablePush = async () => {
    setRequestingPush(true);
    await requestPushPermission();
    setRequestingPush(false);
  };

  const getPushStatusBadge = () => {
    if (!isPushSupported) {
      return (
        <Badge variant="secondary" className="gap-1">
          <XCircle className="w-3 h-3" />
          Not Supported
        </Badge>
      );
    }
    switch (pushPermission) {
      case "granted":
        return (
          <Badge variant="default" className="gap-1 bg-green-600">
            <CheckCircle className="w-3 h-3" />
            Enabled
          </Badge>
        );
      case "denied":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="w-3 h-3" />
            Blocked
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <AlertCircle className="w-3 h-3" />
            Not Enabled
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your notification preferences and account settings
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <CardTitle>Notification Preferences</CardTitle>
          </div>
          <CardDescription>
            Choose how you want to receive alerts and updates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Browser Push Notifications */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold">Browser Push Notifications</h3>
              {getPushStatusBadge()}
            </div>
            
            <div className="ml-6 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex-1">
                  <div className="font-medium">Desktop Notifications</div>
                  <div className="text-sm text-muted-foreground">
                    Receive instant notifications in your browser when new alerts arrive
                  </div>
                </Label>
                {pushPermission === "granted" ? (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    Active
                  </div>
                ) : pushPermission === "denied" ? (
                  <div className="text-sm text-muted-foreground">
                    <p className="text-xs">Blocked in browser settings</p>
                  </div>
                ) : isPushSupported ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEnablePush}
                    disabled={requestingPush}
                  >
                    {requestingPush ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Enable"
                    )}
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Not supported in this browser
                  </span>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Email Notifications */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold">Email Notifications</h3>
            </div>
            
            <div className="ml-6 space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-transactions" className="flex-1">
                  <div className="font-medium">Transaction Alerts</div>
                  <div className="text-sm text-muted-foreground">
                    Receive emails for deposits, withdrawals, and transfers
                  </div>
                </Label>
                <Switch
                  id="email-transactions"
                  checked={emailTransactions}
                  onCheckedChange={setEmailTransactions}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="email-loans" className="flex-1">
                  <div className="font-medium">Loan Approvals</div>
                  <div className="text-sm text-muted-foreground">
                    Get notified when your loan applications are processed
                  </div>
                </Label>
                <Switch
                  id="email-loans"
                  checked={emailLoanApprovals}
                  onCheckedChange={setEmailLoanApprovals}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="email-reminders" className="flex-1">
                  <div className="font-medium">Payment Reminders</div>
                  <div className="text-sm text-muted-foreground">
                    Receive reminders before loan payments are due
                  </div>
                </Label>
                <Switch
                  id="email-reminders"
                  checked={emailPaymentReminders}
                  onCheckedChange={setEmailPaymentReminders}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* SMS Notifications */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold">SMS Notifications</h3>
              <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                Coming Soon
              </span>
            </div>
            
            <div className="ml-6 space-y-4 opacity-75">
              <div className="flex items-center justify-between">
                <Label htmlFor="sms-transactions" className="flex-1">
                  <div className="font-medium">Transaction Alerts</div>
                  <div className="text-sm text-muted-foreground">
                    Receive SMS for deposits, withdrawals, and transfers
                  </div>
                </Label>
                <Switch
                  id="sms-transactions"
                  checked={smsTransactions}
                  onCheckedChange={setSmsTransactions}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="sms-loans" className="flex-1">
                  <div className="font-medium">Loan Approvals</div>
                  <div className="text-sm text-muted-foreground">
                    Get SMS when your loan applications are processed
                  </div>
                </Label>
                <Switch
                  id="sms-loans"
                  checked={smsLoanApprovals}
                  onCheckedChange={setSmsLoanApprovals}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="sms-reminders" className="flex-1">
                  <div className="font-medium">Payment Reminders</div>
                  <div className="text-sm text-muted-foreground">
                    Receive SMS reminders before loan payments are due
                  </div>
                </Label>
                <Switch
                  id="sms-reminders"
                  checked={smsPaymentReminders}
                  onCheckedChange={setSmsPaymentReminders}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              onClick={handleSave} 
              disabled={upsertSettings.isPending}
            >
              {upsertSettings.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
