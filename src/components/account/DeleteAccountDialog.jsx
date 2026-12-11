import React, { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { deleteMyAccount } from '@/api/platform';

/** Confirmation dialog for permanently deleting the signed-in member's account. */
export default function DeleteAccountDialog({ open, onClose }) {
  const t = useTranslation();
  const a = t.account || {};
  const { toast } = useToast();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const word = a.confirmWord || 'DELETE';
  const ready = typed.trim().toUpperCase() === word.toUpperCase();

  const close = () => {
    if (busy) return;
    setTyped('');
    setError('');
    onClose();
  };

  const confirm = async () => {
    if (!ready) return;
    setBusy(true);
    setError('');
    try {
      await deleteMyAccount();
      toast({ title: a.deletedTitle || 'Your account has been deleted', description: a.deletedBody || 'All your data has been removed from Investraders.' });
      // A full reload clears every cached screen of the deleted account.
      window.location.href = '/';
    } catch (e) {
      setError(e.message || a.deleteFailed || 'The account could not be deleted. Please try again.');
      setBusy(false);
    }
  };

  const items = a.deletedItems || [
    'Your profile, photo and matching preferences',
    'Your posts, comments, stories and circle answers',
    'Your private messages and notifications',
    'Your connections, invitations and introduction requests',
    'Investment projects and investor listings you created',
    'Your event and training registrations',
  ];

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" /> {a.deleteTitle || 'Delete your account?'}
          </DialogTitle>
          <DialogDescription>{a.deleteIntro || 'This is permanent and cannot be undone. The following will be deleted immediately:'}</DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
          {items.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="text-xs text-muted-foreground">
          {a.deleteKeep || 'Circles you created that other members still use are handed to one of their moderators.'}
        </p>
        <label className="block space-y-1.5 pt-1">
          <span className="text-sm font-medium text-foreground">{(a.typeToConfirm || 'Type {word} to confirm').replace('{word}', word)}</span>
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" disabled={busy} />
        </label>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={busy}>{t.common?.cancel || 'Cancel'}</Button>
          <Button variant="destructive" onClick={confirm} disabled={!ready || busy}>
            {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            {busy ? (a.deleting || 'Deleting…') : (a.deleteButton || 'Delete my account')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
