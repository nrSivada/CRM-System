"use client"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { Deal, DEAL_STAGES, DealStage, formatCurrency } from "@/types/deal";
import { Briefcase, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useState } from "react";


interface DealsBoardProps {
  canManage : boolean;
}

const filterStages: (DealStage | "All") [] =  ["All", ...DEAL_STAGES];

const getStageVarient = (stage: DealStage) => {
  switch (stage) {
    case "Won" : return "default";
    case "Lost" : return "destructive";
    default : return "outline";
  }
}

export default function DealsBoard({ canManage }: DealsBoardProps) {
  const { token, isLoading } = useAuth();

  const [deals, setDeals ] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [stageFilter, setStageFilter] = useState<DealStage | "All">("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const columnCount = canManage ? 4 : 5;

  const loadDeals = useCallback(async () => {
    if(isLoading || !token)
      return;

    try{
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `/deals?page=${page}&limit=10&stage=${stageFilter === "All" ? "" : stageFilter}`, {}, token
      );

      setDeals(Array.isArray(response.deals) ? response.deals : []);
      setTotalPages(response.pagination?.totalPages || 1);
    }
    catch (error) {
      setError (error instanceof Error ? error.message : "Failed to load deals");
    }
    finally {
      setLoading(false);
    }
  }, [token, isLoading, page, stageFilter]);

  useEffect(() => {
    loadDeals();
  }, [loadDeals]);

  const handleStageChange = async (dealId: string, stage: DealStage) => {
    if(isLoading || !token)
      return;

    try{
      setUpdatingId(dealId);
      setError("");
      await apiRequest(`/deals/${dealId}/stage`, {
        method: "PATCH",
        body: JSON.stringify({stage}),
      }, token);
      await loadDeals();
    }
    catch(error) {
      setError(error instanceof Error ? error.message : "Failed to update deal stage.");
    }
    finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-700">
            Deals
          </h1>

          <p className="text-sm text-muted-foreground">
            View the deals here.
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="w-full justify-between sm:w-44"
              >
                Status: {stageFilter}
                <ChevronDown className="size-4 opacity-50" />
              </Button>
            }
          />

          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuRadioGroup value={stageFilter} onValueChange={(value) => {
              setStageFilter(value as DealStage | "All");
              setPage(1);
            }}
            >
              {filterStages.map((stage) => (
                <DropdownMenuRadioItem key={stage} value={stage}>
                  {stage}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lead</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Revenue</TableHead>
              <TableHead>Status</TableHead>
              {!canManage && <TableHead>Owner</TableHead>}
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading || isLoading ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-24 text-center">
                  Loading deals....
                </TableCell>
              </TableRow>
            ) : deals.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Briefcase className="size-8 text-muted-foreground" />
                    <p>No deals found.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              deals.map((deal) => {
                const isClosed = deal.stage === "Won" || deal.stage === "Lost";
                const leadName = typeof deal.lead === "object" && deal.lead ? deal.lead.name : "-";
                const ownerName = typeof deal.createdBy === "object" && deal.createdBy ? deal.createdBy.name : "-";

                return (
                  <TableRow key={deal._id}>
                    <TableCell className="font-medium">
                      {leadName}
                    </TableCell>
                    <TableCell>{deal.title}</TableCell>
                    <TableCell>{formatCurrency(deal.value)}</TableCell>
                    <TableCell>
                      {canManage && !isClosed ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            disabled={updatingId === deal._id}
                            render={
                              <Button type="button" variant="outline" size="sm" className="w-36 justify-between">
                                {updatingId === deal._id ? "Updating...." : deal.stage}
                                <ChevronDown className="size-4 opacity-50"/>
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="start" className="w-40">
                            <DropdownMenuRadioGroup
                              value={deal.stage}
                              onValueChange={(value) => handleStageChange(
                                deal._id, value as DealStage
                              )}>
                              {DEAL_STAGES.map((stage) => (
                                <DropdownMenuRadioItem key={stage} value={stage}>{stage}</DropdownMenuRadioItem>
                              ))}
                            </DropdownMenuRadioGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Badge variant={getStageVarient(deal.stage)}>
                          {deal.stage}
                        </Badge>
                      )}
                    </TableCell>
                    {!canManage && <TableCell>{ownerName}</TableCell>}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || loading}
            onClick={() => setPage((previous) => previous - 1)}>Previous</Button>

          <Button variant="outline" size="sm" disabled={page >= totalPages || loading}
            onClick={() => setPage((previous) => previous + 1)}>Next</Button>
        </div>
      </div>

    </div>
  )
}