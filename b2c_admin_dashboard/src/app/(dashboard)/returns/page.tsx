"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { returnsService } from "@/services/returns.service";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { returnsColumns } from "@/components/returns/returns-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RETURN_STATUS_LABELS } from "@/lib/constants";

export default function ReturnsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["returns", page, status],
    queryFn: () =>
      returnsService.getReturns({
        page,
        limit: 20,
        status: status !== "all" ? status : undefined,
      }),
    select: (res) => res.data,
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Returns" description="Manage return requests" />

      <div className="flex gap-3">
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {Object.entries(RETURN_STATUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={returnsColumns}
        data={data?.data || []}
        pagination={data?.pagination}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No returns found."
      />
    </div>
  );
}
