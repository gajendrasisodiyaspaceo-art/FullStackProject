"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { AuditLog } from "@/types/audit-log";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";
import { ChevronDown, ChevronRight } from "lucide-react";

function ChangesCell({ changes }: { changes?: AuditLog["changes"] }) {
  const [expanded, setExpanded] = useState(false);

  if (!changes || (!changes.before && !changes.after)) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-1"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? (
          <ChevronDown className="h-3 w-3 mr-1" />
        ) : (
          <ChevronRight className="h-3 w-3 mr-1" />
        )}
        <span className="text-xs">
          {expanded ? "Hide" : "Show"} changes
        </span>
      </Button>
      {expanded && (
        <pre className="text-xs bg-muted rounded p-2 mt-1 max-w-md overflow-auto max-h-40">
          {JSON.stringify(changes, null, 2)}
        </pre>
      )}
    </div>
  );
}

export const auditLogsColumns: ColumnDef<AuditLog>[] = [
  {
    accessorKey: "user",
    header: "User",
    cell: ({ row }) => {
      const user = row.original.user;
      if (typeof user === "object") {
        return (
          <div>
            <p className="text-sm">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        );
      }
      return <span className="text-sm">{user}</span>;
    },
  },
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => (
      <Badge variant="outline" className="font-mono text-xs">
        {row.original.action}
      </Badge>
    ),
  },
  {
    accessorKey: "resource",
    header: "Resource",
    cell: ({ row }) => (
      <div>
        <span className="text-sm">{row.original.resource}</span>
        {row.original.resourceId && (
          <p className="text-xs text-muted-foreground font-mono">
            {row.original.resourceId}
          </p>
        )}
      </div>
    ),
  },
  {
    accessorKey: "changes",
    header: "Changes",
    cell: ({ row }) => <ChangesCell changes={row.original.changes} />,
  },
  {
    accessorKey: "ipAddress",
    header: "IP",
    cell: ({ row }) => (
      <span className="text-xs font-mono text-muted-foreground">
        {row.original.ipAddress || "-"}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => (
      <span className="text-sm">{formatDateTime(row.original.createdAt)}</span>
    ),
  },
];
