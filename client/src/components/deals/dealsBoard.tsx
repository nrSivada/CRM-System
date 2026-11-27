"use client";

import { useCallback, useEffect, useState } from "react";

import { ChevronDown } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";

import {  DropdownMenu,  DropdownMenuContent,  DropdownMenuRadioGroup,  DropdownMenuRadioItem,  DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

import { DEAL_STAGES, formatCurrency } from "@/types/deal";
import type { Deal, DealStage } from "@/types/deal";

interface DealsBoardProps {
  canManage: boolean;
}

export default function DealsBoard({ canManage }: DealsBoardProps) {
  const { token, isLoading } = useAuth();

  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadDeals = useCallback(async () => {
    if (isLoading || !token) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/deals?limit=100", {}, token);

      setDeals(Array.isArray(response.deals) ? response.deals : []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load deals"
      );
    } finally {
      setLoading(false);
    }
  }, [token, isLoading]);

  useEffect(() => {
    loadDeals();
  }, [loadDeals]);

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

  if (loading || isLoading) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Loading deals...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((deal) => deal.stage === stage);

          const total = stageDeals.reduce(
            (sum, deal) => sum + deal.value,
            0
          );

          return (
            <section key={stage} className="rounded-lg border p-3">
              <div className="mb-3">
                <h3 className="font-medium">
                  {stage} ({stageDeals.length})
                </h3>

                <p className="text-xs text-muted-foreground">
                  {formatCurrency(total)}
                </p>
              </div>

              <div className="space-y-3">
                {stageDeals.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No deals.
                  </p>
                ) : (
                  stageDeals.map((deal) => {
                    const isClosed =
                      deal.stage === "Won" || deal.stage === "Lost";

                    const leadName =
                      typeof deal.lead === "object" ? deal.lead.name : "";

                    const ownerName =
                      typeof deal.createdBy === "object"
                        ? deal.createdBy.name
                        : "";

                    return (
                      <div
                        key={deal._id}
                        className="space-y-2 rounded-md border p-3"
                      >
                        <p className="text-sm font-medium">{deal.title}</p>

                        <p className="text-sm">
                          {formatCurrency(deal.value)}
                        </p>

                        {leadName && (
                          <p className="text-xs text-muted-foreground">
                            Lead: {leadName}
                          </p>
                        )}

                        {!canManage && ownerName && (
                          <p className="text-xs text-muted-foreground">
                            Owner: {ownerName}
                          </p>
                        )}

                        {canManage && !isClosed && (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              disabled={updatingId === deal._id}
                              render={
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="w-full justify-between"
                                >
                                  {updatingId === deal._id
                                    ? "Updating..."
                                    : deal.stage}
                                  <ChevronDown className="size-4 opacity-50" />
                                </Button>
                              }
                            />

                            <DropdownMenuContent align="start" className="w-44">
                              <DropdownMenuRadioGroup
                                value={deal.stage}
                                onValueChange={(value) =>
                                  handleStageChange(
                                    deal._id,
                                    value as DealStage
                                  )
                                }
                              >
                                {DEAL_STAGES.map((option) => (
                                  <DropdownMenuRadioItem
                                    key={option}
                                    value={option}
                                  >
                                    {option}
                                  </DropdownMenuRadioItem>
                                ))}
                              </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}