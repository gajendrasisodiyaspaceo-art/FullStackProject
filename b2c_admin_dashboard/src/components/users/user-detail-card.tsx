"use client";

import { User } from "@/types/user";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate, getInitials } from "@/lib/utils";

interface UserDetailCardProps {
  user: User;
}

export function UserDetailCard({ user }: UserDetailCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>User Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-semibold">
              {user.firstName} {user.lastName}
            </h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Role</p>
            <Badge variant="outline" className="mt-1 capitalize">
              {user.role.replace("_", " ")}
            </Badge>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Status</p>
            <div className="mt-1">
              <StatusBadge status={user.isActive ? "active" : "inactive"} />
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Auth Provider</p>
            <p className="text-sm font-medium capitalize mt-1">
              {user.authProvider}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Language</p>
            <p className="text-sm font-medium uppercase mt-1">
              {user.preferredLanguage}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Phone</p>
            <p className="text-sm font-medium mt-1">
              {user.phone || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Joined</p>
            <p className="text-sm font-medium mt-1">
              {formatDate(user.createdAt)}
            </p>
          </div>
          {user.lastLoginAt && (
            <div>
              <p className="text-sm text-muted-foreground">Last Login</p>
              <p className="text-sm font-medium mt-1">
                {formatDate(user.lastLoginAt)}
              </p>
            </div>
          )}
          {user.orderCount !== undefined && (
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-sm font-medium mt-1">{user.orderCount}</p>
            </div>
          )}
        </div>

        {user.addresses.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">
              Addresses ({user.addresses.length})
            </h4>
            <div className="space-y-2">
              {user.addresses.map((addr, i) => (
                <div key={i} className="text-sm bg-muted rounded-md p-3">
                  <p className="font-medium">
                    {addr.fullName} {addr.isDefault && "(Default)"}
                  </p>
                  <p className="text-muted-foreground">
                    {addr.addressLine1}
                    {addr.addressLine2 && `, ${addr.addressLine2}`}
                  </p>
                  <p className="text-muted-foreground">
                    {addr.city}, {addr.country} {addr.postalCode}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
