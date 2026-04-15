"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface BilingualTextareaProps {
  label: string;
  valueEn: string;
  valueAr: string;
  onChangeEn: (value: string) => void;
  onChangeAr: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  rows?: number;
  error?: { en?: string; ar?: string };
}

export function BilingualTextarea({
  label,
  valueEn,
  valueAr,
  onChangeEn,
  onChangeAr,
  required,
  disabled,
  rows = 3,
  error,
}: BilingualTextareaProps) {
  return (
    <div className="space-y-3">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground font-medium">EN</span>
          <Textarea
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            placeholder={`${label} (English)`}
            disabled={disabled}
            rows={rows}
          />
          {error?.en && (
            <p className="text-xs text-destructive">{error.en}</p>
          )}
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground font-medium">AR</span>
          <Textarea
            value={valueAr}
            onChange={(e) => onChangeAr(e.target.value)}
            placeholder={`${label} (Arabic)`}
            dir="rtl"
            disabled={disabled}
            rows={rows}
          />
          {error?.ar && (
            <p className="text-xs text-destructive">{error.ar}</p>
          )}
        </div>
      </div>
    </div>
  );
}
