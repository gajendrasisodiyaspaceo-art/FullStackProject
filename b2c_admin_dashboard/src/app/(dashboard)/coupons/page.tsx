"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { couponsService } from "@/services/coupons.service";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { couponsColumns } from "@/components/coupons/coupons-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { Search, Plus } from "lucide-react";
import Link from "next/link";

export default function CouponsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useQuery({
    queryKey: ["coupons", page, debouncedSearch],
    queryFn: () =>
      couponsService.getCoupons({
        page,
        limit: 20,
        search: debouncedSearch || undefined,
      }),
    select: (res) => res.data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        description="Manage discount coupons"
        actions={
          <Button asChild>
            <Link href="/coupons/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Coupon
            </Link>
          </Button>
        }
      />

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by code..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
      </div>

      <DataTable
        columns={couponsColumns}
        data={data?.data || []}
        pagination={data?.pagination}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No coupons found."
      />
    </div>
  );
}
