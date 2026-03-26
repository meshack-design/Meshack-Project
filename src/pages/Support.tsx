import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HelpCircle, Mail, Phone, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const faqs = [
  { q: "How do I apply for a loan?", a: "Navigate to the Loans page from the sidebar, choose a loan product, and click 'Apply'. Fill out the application form and submit for review." },
  { q: "How do I make a savings deposit?", a: "Go to the Savings page, click 'Deposit', enter the amount and confirm. The funds will reflect in your account immediately." },
  { q: "How do I check my loan balance?", a: "Visit the Loans page to see all your active loans along with current balances and upcoming payment dates." },
  { q: "How can I update my profile?", a: "Click on 'My Profile' in the sidebar to update your personal details including phone number and name." },
  { q: "What are the interest rates on savings?", a: "Our standard savings account earns 3.5% per annum. Visit the Savings page for more details on your account." },
];

const Support = () => {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success("Your message has been sent. We'll get back to you shortly.");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Help & Support</h1>
        <p className="text-muted-foreground">Get answers to your questions or contact our team</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Phone, label: "Call Us", detail: "+254 700 000 000" },
          { icon: Mail, label: "Email", detail: "support@silverstone.co.ke" },
          { icon: MessageSquare, label: "Live Chat", detail: "Mon–Fri, 8am–5pm" },
        ].map((c) => (
          <Card key={c.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-lg bg-primary/10 p-3">
                <c.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{c.label}</p>
                <p className="text-sm text-muted-foreground">{c.detail}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" /> Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent>{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Us</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What do you need help with?" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your issue…" rows={5} />
            </div>
            <Button type="submit">Send Message</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Support;
