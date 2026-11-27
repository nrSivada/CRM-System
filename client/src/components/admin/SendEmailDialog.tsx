"use client";

import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";

import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {  Dialog,  DialogContent,  DialogDescription,  DialogFooter,  DialogHeader,  DialogTitle,} from "@/components/ui/dialog";

type SalesUser = {
  _id: string;
  name: string;
  email: string;
};

type SalesTeamResponse = {
  success: boolean;
  users: SalesUser[];
};

type SendEmailResponse = {
  success: boolean;
  message: string;
  sent?: number;
  failed?: number;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: string | null;
  recipientCount: number;
  sendToAll: boolean;
  customerIds: string[];
  search: string;
  onSent?: () => void;
};

export function SendEmailDialog({
  open,
  onOpenChange,
  token,
  recipientCount,
  sendToAll,
  customerIds,
  search,
  onSent,
}: Props) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [salesTeam, setSalesTeam] = useState<SalesUser[]>([]);
  const [ccEmails, setCcEmails] = useState<string[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open || !token || salesTeam.length > 0) return;

    const loadTeam = async () => {
      try {
        setLoadingTeam(true);

        const data: SalesTeamResponse = await apiRequest(
          "/customers/sales-team",
          {},
          token
        );

        setSalesTeam(Array.isArray(data.users) ? data.users : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load sales team"
        );
      } finally {
        setLoadingTeam(false);
      }
    };

    loadTeam();
  }, [open, token, salesTeam.length]);

  useEffect(() => {
    if (open) {
      setError("");
      setSuccess("");
    }
  }, [open]);

  const toggleCc = (email: string) =>
    setCcEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );

  const allCcSelected =
    salesTeam.length > 0 && salesTeam.every((u) => ccEmails.includes(u.email));

  const toggleAllCc = () =>
    setCcEmails(allCcSelected ? [] : salesTeam.map((u) => u.email));

  const handleSend = async () => {
    if (!token) return;

    if (!subject.trim() || !message.trim()) {
      setError("Subject and message are required");
      return;
    }

    try {
      setSending(true);
      setError("");
      setSuccess("");

      const data: SendEmailResponse = await apiRequest(
        "/customers/send-email",
        {
          method: "POST",
          body: JSON.stringify({
            sendToAll,
            customerIds: sendToAll ? [] : customerIds,
            search: sendToAll ? search : "",
            cc: ccEmails,
            subject: subject.trim(),
            message: message.trim(),
          }),
        },
        token
      );

      setSuccess(data.message || "Email sent");

      setSubject("");
      setMessage("");
      setCcEmails([]);

      onSent?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !sending && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Send email to customers</DialogTitle>
          <DialogDescription>
            {sendToAll
              ? search
                ? `Sending to all ${recipientCount} customers matching "${search}".`
                : `Sending to all ${recipientCount} customers.`
              : `Sending to ${recipientCount} selected customer${
                  recipientCount === 1 ? "" : "s"
                }.`}{" "}
            Each customer gets their own email.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email-subject">Subject</Label>
            <Input
              id="email-subject"
              placeholder="e.g. Diwali offer just for you"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={sending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-message">Message</Label>
            <Textarea
              id="email-message"
              rows={6}
              placeholder="Write your offer or wishes here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={sending}
            />
            <p className="text-xs text-muted-foreground">
              Use <code>{"{{name}}"}</code> to insert each customer&apos;s name.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>CC sales team</Label>

              {salesTeam.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={toggleAllCc}
                  disabled={sending}
                >
                  {allCcSelected ? "Clear all" : "Select all"}
                </Button>
              )}
            </div>

            <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border p-3">
              {loadingTeam ? (
                <p className="text-sm text-muted-foreground">
                  Loading sales team...
                </p>
              ) : salesTeam.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sales team members found.
                </p>
              ) : (
                salesTeam.map((user) => (
                  <label
                    key={user._id}
                    className="flex cursor-pointer items-center gap-3 text-sm"
                  >
                    <Checkbox
                      checked={ccEmails.includes(user.email)}
                      onCheckedChange={() => toggleCc(user.email)}
                      disabled={sending}
                    />
                    <span className="font-medium">{user.name}</span>
                    <span className="text-muted-foreground">{user.email}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-md border border-green-600/30 bg-green-600/5 p-3 text-sm text-green-700">
              {success}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sending}
          >
            {success ? "Close" : "Cancel"}
          </Button>

          <Button
            onClick={handleSend}
            disabled={sending || !subject.trim() || !message.trim()}
          >
            {sending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Send className="mr-2 size-4" />
            )}
            {sending ? "Sending..." : `Send to ${recipientCount}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}