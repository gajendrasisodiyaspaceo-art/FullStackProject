"use client";

import { useState, useEffect, useCallback } from "react";
import { authService } from "@/services/auth.service";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Shield, ShieldCheck, Copy, RefreshCw } from "lucide-react";

export default function SettingsPage() {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Setup dialog
  const [showSetup, setShowSetup] = useState(false);
  const [setupData, setSetupData] = useState<{
    qrCode: string;
    secret: string;
  } | null>(null);
  const [setupCode, setSetupCode] = useState("");
  const [isSettingUp, setIsSettingUp] = useState(false);

  // Recovery codes dialog
  const [showRecoveryCodes, setShowRecoveryCodes] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);

  // Disable state
  const [isDisabling, setIsDisabling] = useState(false);

  // Regenerate state
  const [isRegenerating, setIsRegenerating] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const { data } = await authService.get2FAStatus();
      setIs2FAEnabled(data.data.enabled);
    } catch {
      toast.error("Failed to fetch 2FA status");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleSetup = async () => {
    setIsSettingUp(true);
    try {
      const { data } = await authService.setup2FA();
      setSetupData({ qrCode: data.data.qrCode, secret: data.data.secret });
      setShowSetup(true);
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || "Failed to setup 2FA";
      toast.error(message);
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSettingUp(true);
    try {
      const { data } = await authService.enable2FA(setupCode);
      setIs2FAEnabled(true);
      setRecoveryCodes(data.data.recoveryCodes);
      setShowSetup(false);
      setSetupData(null);
      setSetupCode("");
      setShowRecoveryCodes(true);
      toast.success("2FA enabled successfully");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || "Invalid verification code";
      toast.error(message);
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleDisable = async () => {
    setIsDisabling(true);
    try {
      await authService.disable2FA();
      setIs2FAEnabled(false);
      toast.success("2FA disabled successfully");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || "Failed to disable 2FA";
      toast.error(message);
    } finally {
      setIsDisabling(false);
    }
  };

  const handleRegenerateCodes = async () => {
    setIsRegenerating(true);
    try {
      const { data } = await authService.regenerateRecoveryCodes();
      setRecoveryCodes(data.data.recoveryCodes);
      setShowRecoveryCodes(true);
      toast.success("Recovery codes regenerated");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || "Failed to regenerate codes";
      toast.error(message);
    } finally {
      setIsRegenerating(false);
    }
  };

  const copyRecoveryCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join("\n"));
    toast.success("Recovery codes copied to clipboard");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your account security settings"
      />

      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              {is2FAEnabled ? (
                <ShieldCheck className="h-6 w-6 text-green-600" />
              ) : (
                <Shield className="h-6 w-6 text-muted-foreground" />
              )}
              <div>
                <CardTitle>Two-Factor Authentication</CardTitle>
                <CardDescription>
                  {is2FAEnabled
                    ? "Your account is protected with 2FA"
                    : "Add an extra layer of security to your account"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <p className="font-medium">
                  Status:{" "}
                  <span
                    className={
                      is2FAEnabled ? "text-green-600" : "text-muted-foreground"
                    }
                  >
                    {is2FAEnabled ? "Enabled" : "Disabled"}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {is2FAEnabled
                    ? "You will be asked for a verification code when logging in"
                    : "Enable 2FA to secure your admin account"}
                </p>
              </div>
              {is2FAEnabled ? (
                <Button
                  variant="destructive"
                  onClick={handleDisable}
                  disabled={isDisabling}
                >
                  {isDisabling && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Disable 2FA
                </Button>
              ) : (
                <Button onClick={handleSetup} disabled={isSettingUp}>
                  {isSettingUp && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Enable 2FA
                </Button>
              )}
            </div>

            {is2FAEnabled && (
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <p className="font-medium">Recovery Codes</p>
                  <p className="text-sm text-muted-foreground">
                    Generate new recovery codes if you&apos;ve lost access to your
                    previous ones
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleRegenerateCodes}
                  disabled={isRegenerating}
                >
                  {isRegenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                  )}
                  Regenerate
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Setup Dialog */}
      <Dialog open={showSetup} onOpenChange={setShowSetup}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Set Up Two-Factor Authentication</DialogTitle>
            <DialogDescription>
              Scan the QR code with your authenticator app (Google Authenticator,
              Authy, etc.)
            </DialogDescription>
          </DialogHeader>
          {setupData && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <img
                  src={setupData.qrCode}
                  alt="2FA QR Code"
                  className="w-48 h-48"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Or enter this code manually:
                </Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-2 bg-muted rounded text-xs font-mono break-all">
                    {setupData.secret}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(setupData.secret);
                      toast.success("Secret copied");
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <form onSubmit={handleEnable} className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="setup-code">Verification Code</Label>
                  <Input
                    id="setup-code"
                    type="text"
                    placeholder="000000"
                    value={setupCode}
                    onChange={(e) => setSetupCode(e.target.value)}
                    required
                    maxLength={6}
                    disabled={isSettingUp}
                    className="text-center text-lg tracking-widest"
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSettingUp || setupCode.length !== 6}
                >
                  {isSettingUp && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Verify & Enable
                </Button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Recovery Codes Dialog */}
      <Dialog open={showRecoveryCodes} onOpenChange={setShowRecoveryCodes}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Recovery Codes</DialogTitle>
            <DialogDescription>
              Save these recovery codes in a safe place. Each code can only be
              used once to sign in if you lose access to your authenticator app.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-4 bg-muted rounded-lg">
              {recoveryCodes.map((code, i) => (
                <code key={i} className="text-sm font-mono text-center py-1">
                  {code}
                </code>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={copyRecoveryCodes}
            >
              <Copy className="mr-2 h-4 w-4" />
              Copy All Codes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
