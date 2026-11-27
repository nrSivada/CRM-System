"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import type { FollowUp } from "@/types/followUp";

import FollowUpForm from "./followUpForm";
import FollowUpList from "./followUpList";

interface FollowUpSectionProps {
  leadId: string;
}

export default function FollowUpSection({
  leadId,
}: FollowUpSectionProps) {
  const { token, isLoading } = useAuth();

  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadFollowUps = useCallback(async () => {
    if (isLoading || !token) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `/leads/${leadId}/follow-ups`,
        {},
        token
      );

      setFollowUps(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load reminders"
      );
    } finally {
      setLoading(false);
    }
  }, [leadId, token, isLoading]);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  const handleCreateFollowUp = async (data: {
    title: string;
    description: string;
  }) => {
    if (isLoading || !token) return;

    try {
      setSaving(true);
      setError("");

      await apiRequest(
        `/leads/${leadId}/follow-ups`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
        token
      );

      await loadFollowUps();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create reminder"
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteFollowUp = async (
    followUpId: string
  ) => {
    if (isLoading || !token) return;

    try {
      setCompletingId(followUpId);
      setError("");

      await apiRequest(
        `/follow-ups/${followUpId}/complete`,
        {
          method: "PATCH",
        },
        token
      );

      await loadFollowUps();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to complete reminder"
      );
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">
          Follow-up Reminders
        </h2>

        <p className="text-sm text-muted-foreground">
          Schedule and track your next interactions with this lead.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <FollowUpForm
        onSubmit={handleCreateFollowUp}
        loading={saving || isLoading}
      />

      <div className="border-t pt-5">
        <h3 className="mb-4 font-medium">
          Scheduled Reminders
        </h3>

        <FollowUpList
          followUps={followUps}
          loading={loading || isLoading}
          onComplete={handleCompleteFollowUp}
          completingId={completingId}
        />
      </div>
    </div>
  );
}