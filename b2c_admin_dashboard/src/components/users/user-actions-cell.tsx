"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import { User } from "@/types/user";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, UserCheck, UserX, Shield } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface UserActionsCellProps {
  user: User;
}

export function UserActionsCell({ user }: UserActionsCellProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const statusMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      usersService.updateUserStatus(user._id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", user._id] });
      toast.success(
        `User ${user.isActive ? "deactivated" : "activated"} successfully`
      );
    },
    onError: () => {
      toast.error("Failed to update user status");
    },
  });

  const roleMutation = useMutation({
    mutationFn: (role: "buyer" | "admin" | "super_admin") =>
      usersService.updateUserRole(user._id, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", user._id] });
      toast.success("User role updated successfully");
    },
    onError: () => {
      toast.error("Failed to update user role");
    },
  });

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/users/${user._id}`}>
            <Eye className="h-4 w-4" />
            View Details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            statusMutation.mutate(!user.isActive);
            setOpen(false);
          }}
          disabled={statusMutation.isPending}
        >
          {user.isActive ? (
            <>
              <UserX className="h-4 w-4" />
              Deactivate User
            </>
          ) : (
            <>
              <UserCheck className="h-4 w-4" />
              Activate User
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Shield className="h-4 w-4" />
            Change Role
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={user.role}
              onValueChange={(value) => {
                roleMutation.mutate(
                  value as "buyer" | "admin" | "super_admin"
                );
                setOpen(false);
              }}
            >
              <DropdownMenuRadioItem value="buyer">
                Buyer
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="admin">
                Admin
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="super_admin">
                Super Admin
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
