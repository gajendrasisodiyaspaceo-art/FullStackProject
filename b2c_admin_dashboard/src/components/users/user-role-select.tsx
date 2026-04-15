"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User } from "@/types/user";

interface UserRoleSelectProps {
  user: User;
}

export function UserRoleSelect({ user }: UserRoleSelectProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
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
    <div className="space-y-1.5">
      <Label>Role</Label>
      <Select
        value={user.role}
        onValueChange={(v) =>
          mutation.mutate(v as "buyer" | "admin" | "super_admin")
        }
        disabled={mutation.isPending}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="buyer">Buyer</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="super_admin">Super Admin</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
