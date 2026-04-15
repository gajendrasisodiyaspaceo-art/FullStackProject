"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BilingualInputProps {
  label: string;
  valueEn: string;
  valueAr: string;
  onChangeEn: (value: string) => void;
  onChangeAr: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  error?: { en?: string; ar?: string };
}

export function BilingualInput({
  label,
  valueEn,
  valueAr,
  onChangeEn,
  onChangeAr,
  required,
  disabled,
  error,
}: BilingualInputProps) {
  return (
    <div className="space-y-3">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground font-medium">EN</span>
          </div>
          <Input
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            placeholder={`${label} (English)`}
            disabled={disabled}
          />
          {error?.en && (
            <p className="text-xs text-destructive">{error.en}</p>
          )}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground font-medium">AR</span>
          </div>
          <Input
            value={valueAr}
            onChange={(e) => onChangeAr(e.target.value)}
            placeholder={`${label} (Arabic)`}
            dir="rtl"
            disabled={disabled}
          />
          {error?.ar && (
            <p className="text-xs text-destructive">{error.ar}</p>
          )}
        </div>
      </div>
    </div>
  );
}
