import React from 'react';
import { Ban, Flag, MoreHorizontal, ShieldCheck } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { useBlocks } from '@/hooks/useBlocks';
import { reportUser } from '@/api/platform';

/** Block / unblock and report actions for another member. */
export function useMemberSafety(target) {
  const { user } = useAuth();
  const { toast } = useToast();
  const t = useTranslation();
  const s = t.safety || {};
  const { isBlocked, block, unblock } = useBlocks();
  const name = target?.full_name || target?.author_name || s.thisMember || 'this member';
  const blocked = isBlocked(target?.id);

  const fail = (e) => toast({ title: s.actionFailed || 'That did not work', description: e.message, variant: 'destructive' });

  const toggleBlock = async () => {
    if (!target?.id) return;
    if (blocked) {
      try {
        await unblock(target.id);
        toast({ title: (s.unblocked || '{name} is unblocked').replace('{name}', name) });
      } catch (e) { fail(e); }
      return;
    }
    if (!window.confirm((s.blockConfirm || 'Block {name}? They will not be able to message you or send you connection requests, and you will no longer see their posts, comments or stories.').replace('{name}', name))) return;
    try {
      await block(target.id);
      toast({ title: (s.blocked || '{name} is blocked').replace('{name}', name), description: s.blockedToastBody || 'You can unblock them from Settings & privacy.' });
    } catch (e) { fail(e); }
  };

  const report = async () => {
    if (!target?.id) return;
    const reason = window.prompt((s.reportReason || 'Why are you reporting {name}? (optional)').replace('{name}', name));
    if (reason === null) return;
    try {
      await reportUser({ user, target: { id: target.id, full_name: name }, reason });
      toast({ title: s.reported || 'Member reported', description: s.reportedBody || 'Thank you — moderators have been notified.' });
    } catch (e) { fail(e); }
  };

  return { name, blocked, toggleBlock, report, canAct: Boolean(user?.id && target?.id && target.id !== user.id) };
}

export default function MemberSafetyMenu({ target, className = '' }) {
  const t = useTranslation();
  const s = t.safety || {};
  const { name, blocked, toggleBlock, report, canAct } = useMemberSafety(target);
  if (!canAct) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`flex h-9 w-9 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:text-foreground ${className}`}
          aria-label={s.moreActions || 'More actions'}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={report} className="text-orange-600 focus:text-orange-600">
          <Flag className="mr-2 h-4 w-4" /> {s.reportMember || 'Report member'}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={toggleBlock} className={blocked ? '' : 'text-destructive focus:text-destructive'}>
          {blocked ? <ShieldCheck className="mr-2 h-4 w-4" /> : <Ban className="mr-2 h-4 w-4" />}
          {blocked ? (s.unblockName || 'Unblock {name}').replace('{name}', name) : (s.blockName || 'Block {name}').replace('{name}', name)}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
