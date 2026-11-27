"use client";

import { useCallback, useEffect, useState } from "react";

import { ChevronDown } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";

import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuRadioGroup,  DropdownMenuRadioItem,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import { DEAL_STAGES, formatCurrency } from "@/types/deal";
import type { Deal, DealStage } from "@/types/deal";

import DealForm from "./dealForm";

interface DealSectionProps {
  leadId: string;
  canManage: boolean;
}

export default function DealSection({
  leadId,
  canManage,
}: DealSectionProps) {
  const { token, isLoading } = useAuth();

  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadDeals = useCallback(async () => {
    if (isLoading || !token) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `/leads/${leadId}/deals`,
        {},
        token
      );

      setDeals(Array.isArray(response.deals) ? response.deals : []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load deals"
      );
    } finally {
      setLoading(false);
    }
  }, [leadId, token, isLoading]);

  useEffect(() => {
    loadDeals();
  }, [loadDeals]);

  const handleCreateDeal = async (data: {
    title: string;
    value: number;
  }) => {
    if (isLoading || !token) return;

    try {
      setSaving(true);
      setError("");

      await apiRequest(
        `/leads/${leadId}/deals`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
        token
      );

      await loadDeals();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to create deal"
      );

      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleStageChange = async (dealId: string, stage: DealStage) => {
    if (isLoading || !token) return;

    try {
      setUpdatingId(dealId);
      setError("");

      await apiRequest(
        `/deals/${dealId}/stage`,
        {
          method: "PATCH",
          body: JSON.stringify({ stage }),
        },
        token
      );

      await loadDeals();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update deal stage"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Deals</h2>

        <p className="text-sm text-muted-foreground">
          Track the sales opportunities for this lead.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {canManage && (
        <DealForm onSubmit={handleCreateDeal} loading={saving || isLoading} />
      )}

      <div className="border-t pt-5">
        <h3 className="mb-4 font-medium">All Deals ({deals.length})</h3>

        {loading || isLoading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Loading deals...
          </div>
        ) : deals.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No deals yet.
          </div>
        ) : (
          <div className="space-y-3">
            {deals.map((deal) => {
              const isClosed =
                deal.stage === "Won" || deal.stage === "Lost";

              return (
                <div
                  key={deal._id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{deal.title}</p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatCurrency(deal.value)}
                    </p>

                    {isClosed && deal.closedAt && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Closed on{" "}
                        {new Date(deal.closedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {canManage && !isClosed ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={updatingId === deal._id}
                        render={
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-40 justify-between"
                          >
                            {updatingId === deal._id
                              ? "Updating..."
                              : deal.stage}
                            <ChevronDown className="size-4 opacity-50" />
                          </Button>
                        }
                      />

                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuRadioGroup
                          value={deal.stage}
                          onValueChange={(value) =>
                            handleStageChange(deal._id, value as DealStage)
                          }
                        >
                          {DEAL_STAGES.map((stage) => (
                            <DropdownMenuRadioItem
                              key={stage}
                              value={stage}
                            >
                              {stage}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <span className="w-fit rounded-full bg-muted px-3 py-1 text-xs">
                      {deal.stage}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}