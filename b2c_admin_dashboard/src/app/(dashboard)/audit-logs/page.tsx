"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { auditLogsService } from "@/services/audit-logs.service";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { auditLogsColumns } from "@/components/audit-logs/audit-logs-table";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("all");
  const [resource, setResource] = useState("all");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();

  const { data, isLoading } = useQuery({
    queryKey: ["audit-logs", page, action, resource, startDate, endDate],
    queryFn: () =>
      auditLogsService.getAuditLogs({
        page,
        limit: 20,
        action: action !== "all" ? action : undefined,
        resource: resource !== "all" ? resource : undefined,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
      }),
    select: (res) => res.data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Track admin actions and changes"
      />

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <Select
          value={resource}
          onValueChange={(v) => {
            setResource(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Resource" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Resources</SelectItem>
            <SelectItem value="Product">Product</SelectItem>
            <SelectItem value="Category">Category</SelectItem>
            <SelectItem value="Order">Order</SelectItem>
            <SelectItem value="User">User</SelectItem>
            <SelectItem value="Coupon">Coupon</SelectItem>
            <SelectItem value="Review">Review</SelectItem>
            <SelectItem value="Return">Return</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={action}
          onValueChange={(v) => {
            setAction(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="create">Create</SelectItem>
            <SelectItem value="update">Update</SelectItem>
            <SelectItem value="delete">Delete</SelectItem>
          </SelectContent>
        </Select>

        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      <DataTable
        columns={auditLogsColumns}
        data={data?.data || []}
        pagination={data?.pagination}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No audit logs found."
      />
    </div>
  );
}
