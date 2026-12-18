import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { XCHEESE_ACKNOWLEDGMENTS } from '@/lib/xcheeseTerms';
import { TermsContent } from './TermsContent';

export function TermsConsent({ open, onClose, onAccept }: { open: boolean; onClose: () => void; onAccept: () => void }) {
  const [checked, setChecked] = useState<boolean[]>([false, false, false]);
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogContent className="w-[calc(100%-2rem)] max-w-2xl max-h-[90dvh] flex flex-col border-primary/30 rounded-xl p-5">
      <DialogHeader className="shrink-0 pr-6">
        <DialogTitle>xCHEESE Terms of Use &amp; Risk Disclaimer</DialogTitle>
        <DialogDescription>Read the terms and acknowledge each risk before using Mint or Redeem.</DialogDescription>
      </DialogHeader>
      <div className="min-h-0 overflow-y-auto pr-2"><TermsContent /></div>
      <div className="shrink-0 space-y-3 border-t border-border pt-4">
        {XCHEESE_ACKNOWLEDGMENTS.map((text, index) => <label key={text} className="flex items-start gap-3 text-xs leading-relaxed cursor-pointer">
          <Checkbox className="mt-0.5" checked={checked[index]} onCheckedChange={value => setChecked(previous => previous.map((item, i) => i === index ? value === true : item))} />
          <span>{text}</span>
        </label>)}
        <p className="text-xs text-muted-foreground">Acceptance does not send a transaction. Review your amount and click Mint or Redeem again to open Anchor.</p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!checked.every(Boolean)} onClick={() => { if (checked.every(Boolean)) onAccept(); }}>Accept terms</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}