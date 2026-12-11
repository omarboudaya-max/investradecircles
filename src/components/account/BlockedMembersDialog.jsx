import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { useBlocks } from '@/hooks/useBlocks';

/** Lists the members the user has blocked, with a way to unblock each one. */
export default function BlockedMembersDialog({ open, onClose }) {
  const t = useTranslation();
  const s = t.safety || {};
  const { toast } = useToast();
  const { blockedRows, unblock } = useBlocks();
  const [busyId, setBusyId] = useState(null);
  const ids = blockedRows.map((r) => r.blocked_id);

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['blocked-profiles', ids.join(',')],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('id, full_name, avatar_url, headline').in('id', ids);
      return data || [];
    },
    enabled: open && ids.length > 0,
  });

  const doUnblock = async (profile) => {
    setBusyId(profile.id);
    try {
      await unblock(profile.id);
      toast({ title: (s.unblocked || '{name} is unblocked').replace('{name}', profile.full_name || s.thisMember || 'This member') });
    } catch (e) {
      toast({ title: s.actionFailed || 'That did not work', description: e.message, variant: 'destructive' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{s.blockedMembers || 'Blocked members'}</DialogTitle>
          <DialogDescription>{s.blockedHelp || 'Blocked members cannot message you or send you connection requests, and you no longer see their posts, comments or stories. They are not told that you blocked them.'}</DialogDescription>
        </DialogHeader>
        {ids.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{s.noBlocked || 'You have not blocked anyone.'}</p>
        ) : isLoading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : (
          <ul className="divide-y">
            {profiles.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-bold text-muted-foreground">
                  {p.avatar_url ? <img src={p.avatar_url} alt="" className="h-full w-full object-cover" /> : (p.full_name || '?').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{p.full_name || s.thisMember || 'Member'}</p>
                  {p.headline && <p className="truncate text-xs text-muted-foreground">{p.headline}</p>}
                </div>
                <Button size="sm" variant="outline" disabled={busyId === p.id} onClick={() => doUnblock(p)}>
                  {busyId === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : (s.unblock || 'Unblock')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
