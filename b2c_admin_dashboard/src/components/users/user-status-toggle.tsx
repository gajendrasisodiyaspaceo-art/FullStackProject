"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User } from "@/types/user";

interface UserStatusToggleProps {
  user: User;
}

export function UserStatusToggle({ user }: UserStatusToggleProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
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

  return (
    <div className="flex items-center gap-2">
      <Switch
        id="user-status"
        checked={user.isActive}
        onCheckedChange={(checked) => mutation.mutate(checked)}
        disabled={mutation.isPending}
      />
      <Label htmlFor="user-status">
        {user.isActive ? "Active" : "Inactive"}
      </Label>
    </div>
  );
}
