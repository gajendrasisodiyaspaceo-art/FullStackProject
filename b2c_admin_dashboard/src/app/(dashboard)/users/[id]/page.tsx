"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import { PageHeader } from "@/components/shared/page-header";
import { UserDetailCard } from "@/components/users/user-detail-card";
import { UserStatusToggle } from "@/components/users/user-status-toggle";
import { UserRoleSelect } from "@/components/users/user-role-select";
import { DetailSkeleton } from "@/components/shared/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function UserDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: user, isLoading } = useQuery({
    queryKey: ["user", id],
    queryFn: () => usersService.getUserById(id),
    select: (res) => res.data.data,
  });

  if (isLoading) return <DetailSkeleton />;
  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${user.firstName || ""} ${user.lastName || ""}`.trim() || "User"}
        backHref="/users"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UserDetailCard user={user} />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <UserStatusToggle user={user} />
              <UserRoleSelect user={user} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
