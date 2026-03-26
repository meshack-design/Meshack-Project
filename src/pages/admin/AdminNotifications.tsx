import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAllMembers } from "@/hooks/useAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Bell, Send, Users, User, Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import NotificationTemplates from "@/components/admin/NotificationTemplates";

type NotificationType = "info" | "success" | "warning" | "error";
type NotificationCategory = "general" | "loan" | "savings" | "payment";

const AdminNotifications = () => {
  const { data: members, isLoading: membersLoading } = useAllMembers();
  const [sending, setSending] = useState(false);
  const [sendToAll, setSendToAll] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<NotificationType>("info");
  const [category, setCategory] = useState<NotificationCategory>("general");
  const [actionUrl, setActionUrl] = useState("");

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setType("info");
    setCategory("general");
    setActionUrl("");
    setSelectedUserId("");
  };

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) {
      toast.error("Please fill in title and message");
      return;
    }

    if (!sendToAll && !selectedUserId) {
      toast.error("Please select a member");
      return;
    }

    setSending(true);

    try {
      if (sendToAll) {
        // Send to all members
        if (!members || members.length === 0) {
          toast.error("No members found");
          setSending(false);
          return;
        }

        const notifications = members.map((member) => ({
          user_id: member.user_id,
          title: title.trim(),
          message: message.trim(),
          type,
          category,
          action_url: actionUrl.trim() || null,
        }));

        const { error } = await supabase.from("notifications").insert(notifications);

        if (error) throw error;

        toast.success(`Notification sent to ${members.length} members`);
      } else {
        // Send to specific user
        const { error } = await supabase.from("notifications").insert({
          user_id: selectedUserId,
          title: title.trim(),
          message: message.trim(),
          type,
          category,
          action_url: actionUrl.trim() || null,
        });

        if (error) throw error;

        const member = members?.find((m) => m.user_id === selectedUserId);
        toast.success(
          `Notification sent to ${member?.first_name || "member"} ${member?.last_name || ""}`
        );
      }

      resetForm();
    } catch (error) {
      console.error("Error sending notification:", error);
      toast.error("Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Send Notifications</h1>
        <p className="text-muted-foreground mt-1">
          Send notifications to specific members or all users
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Templates */}
        <div className="lg:col-span-1">
          <NotificationTemplates
            onSelectTemplate={({ title: t, message: m, type: ty, category: c, actionUrl: a }) => {
              setTitle(t);
              setMessage(m);
              setType(ty);
              setCategory(c);
              setActionUrl(a);
            }}
          />
        </div>

        {/* Main Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Compose Notification
            </CardTitle>
            <CardDescription>
              Create and send a notification to your members
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Recipient Selection */}
            <div className="space-y-4">
              <Label className="text-base font-medium">Recipients</Label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="sendToAll"
                  checked={sendToAll}
                  onCheckedChange={(checked) => {
                    setSendToAll(checked === true);
                    if (checked) setSelectedUserId("");
                  }}
                />
                <label
                  htmlFor="sendToAll"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  Send to all members ({members?.length ?? 0})
                </label>
              </div>

              {!sendToAll && (
                <div className="space-y-2">
                  <Label htmlFor="member">Select Member</Label>
                  <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a member..." />
                    </SelectTrigger>
                    <SelectContent>
                      {membersLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading members...
                        </SelectItem>
                      ) : (
                        members?.map((member) => (
                          <SelectItem key={member.user_id} value={member.user_id}>
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              {member.first_name} {member.last_name}
                              <span className="text-muted-foreground">
                                ({member.member_id})
                              </span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Notification title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Write your notification message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
              />
            </div>

            {/* Type and Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as NotificationType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as NotificationCategory)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="loan">Loan</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Action URL */}
            <div className="space-y-2">
              <Label htmlFor="actionUrl">Action URL (Optional)</Label>
              <Input
                id="actionUrl"
                placeholder="/dashboard/loans"
                value={actionUrl}
                onChange={(e) => setActionUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Link to navigate when user clicks the notification
              </p>
            </div>

            {/* Submit */}
            <Button onClick={handleSend} disabled={sending} className="w-full">
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Notification
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>How the notification will appear</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`p-4 rounded-lg border-l-4 ${
                type === "info"
                  ? "bg-blue-50 border-blue-500"
                  : type === "success"
                  ? "bg-green-50 border-green-500"
                  : type === "warning"
                  ? "bg-yellow-50 border-yellow-500"
                  : "bg-red-50 border-red-500"
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell
                  className={`w-5 h-5 mt-0.5 ${
                    type === "info"
                      ? "text-blue-600"
                      : type === "success"
                      ? "text-green-600"
                      : type === "warning"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-semibold ${
                      type === "info"
                        ? "text-blue-900"
                        : type === "success"
                        ? "text-green-900"
                        : type === "warning"
                        ? "text-yellow-900"
                        : "text-red-900"
                    }`}
                  >
                    {title || "Notification Title"}
                  </p>
                  <p
                    className={`text-sm mt-1 ${
                      type === "info"
                        ? "text-blue-700"
                        : type === "success"
                        ? "text-green-700"
                        : type === "warning"
                        ? "text-yellow-700"
                        : "text-red-700"
                    }`}
                  >
                    {message || "Your notification message will appear here..."}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        type === "info"
                          ? "bg-blue-200 text-blue-800"
                          : type === "success"
                          ? "bg-green-200 text-green-800"
                          : type === "warning"
                          ? "bg-yellow-200 text-yellow-800"
                          : "bg-red-200 text-red-800"
                      }`}
                    >
                      {category}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Recipients:</strong>{" "}
                {sendToAll
                  ? `All members (${members?.length ?? 0})`
                  : selectedUserId
                  ? members?.find((m) => m.user_id === selectedUserId)?.first_name ||
                    "Selected member"
                  : "None selected"}
              </p>
              {actionUrl && (
                <p>
                  <strong>Action:</strong> {actionUrl}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminNotifications;
