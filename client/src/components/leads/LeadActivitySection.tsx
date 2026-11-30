"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import type {  ActivityType,  LeadActivity,} from "@/types/leadActivity";

import LeadActivityForm from "./LeadActivityForm";
import LeadActivityTimeline from "./LeadActivityTimeline";

interface LeadActivitySectionProps {
  leadId: string;
}

export default function LeadActivitySection({
  leadId,
}: LeadActivitySectionProps) {
  const { token, isLoading } = useAuth();
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    if (isLoading || !token) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `/leads/${leadId}/activities`,
        {},
        token
      );

      setActivities(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load activities"
      );
    } finally {
      setLoading(false);
    }
  }, [leadId, token, isLoading]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleAddActivity = async (data: {
    type: ActivityType;
    description: string;
  }) => {
    if (isLoading || !token) return;

    try {
      setSaving(true);
      setError("");

      await apiRequest(
        `/leads/${leadId}/activities`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
        token
      );

      await loadActivities();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create activity"
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 rounded-xl border-2  p-5">
      <div>
        <h2 className="text-lg font-semibold">
          Lead Activity
        </h2>

        <p className="text-sm text-muted-foreground">
          Track calls, emails, meetings, and notes.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <LeadActivityForm
        onSubmit={handleAddActivity}
        loading={saving || isLoading}
      />

      <div className="border-t pt-5">
        <h3 className="mb-4 font-medium">
          Activity Timeline
        </h3>

        <LeadActivityTimeline
          activities={activities}
          loading={loading || isLoading}
        />
      </div>
    </div>
  );
}