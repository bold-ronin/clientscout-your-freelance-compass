import { useNavigate } from "react-router-dom";
import { Sparkles, Check, Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message?: string;
}

export function UpgradeModal({ open, onOpenChange, message }: UpgradeModalProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-border bg-card">
        <DialogHeader className="space-y-3 text-left">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <DialogTitle className="text-xl font-semibold">
            Daily Free Scan Limit Reached
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {message ||
              "You've reached your limit of 2 free lead scans for today. Upgrade to ClientScout Pro to keep hunting high-match freelance jobs without limits."}
          </DialogDescription>
        </DialogHeader>

        <div className="my-2 rounded-xl border border-border bg-muted/40 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-foreground">ClientScout Pro</span>
            <span className="text-sm font-bold text-primary">$19 / month</span>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary shrink-0" />
              Unlimited daily AI lead scans
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary shrink-0" />
              Priority AI proposal generation & scoring
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary shrink-0" />
              Unlimited AI Chat strategy sessions
            </li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button
            className="w-full gap-2"
            onClick={() => {
              onOpenChange(false);
              navigate("/billing");
            }}
          >
            <Zap className="h-4 w-4" />
            Upgrade to Pro
          </Button>
          <Button
            variant="ghost"
            className="w-full sm:w-auto"
            onClick={() => onOpenChange(false)}
          >
            Maybe later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
