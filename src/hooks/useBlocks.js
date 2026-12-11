import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { isMissingSchema } from '@/api/platform';

const EMPTY = new Set();

/**
 * The members the signed-in user has blocked. Their posts, comments, stories and
 * conversations are hidden, and the database refuses messages and connection
 * requests between the two.
 */
export function useBlocks() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ['user-blocks', user?.id];

  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data: rows, error } = await supabase.from('UserBlock').select('blocked_id, created_date').eq('blocker_id', user.id);
      if (error) {
        if (isMissingSchema(error)) return { rows: [], available: false };
        throw new Error(error.message);
      }
      return { rows: rows || [], available: true };
    },
    enabled: Boolean(user?.id),
    staleTime: 5 * 60 * 1000,
  });

  const blockedIds = useMemo(() => (data?.rows?.length ? new Set(data.rows.map((r) => r.blocked_id)) : EMPTY), [data]);

  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['user-blocks', user?.id] });
    // Blocking ends a connection and hides content: refresh what depends on it.
    for (const k of ['posts', 'circle-feed-posts', 'stories', 'dms', 'dms-received', 'comments']) {
      queryClient.invalidateQueries({ queryKey: [k] });
    }
  }, [queryClient, user?.id]);

  const block = useCallback(async (targetId) => {
    if (!user?.id) throw new Error('Please sign in first.');
    if (data && !data.available) throw new Error('Blocking is not available yet. Please try again later.');
    const { error } = await supabase.from('UserBlock').insert({ blocker_id: user.id, blocked_id: targetId });
    if (error && error.code !== '23505') throw new Error(error.message);
    refresh();
  }, [user?.id, data, refresh]);

  const unblock = useCallback(async (targetId) => {
    const { error } = await supabase.from('UserBlock').delete().eq('blocker_id', user.id).eq('blocked_id', targetId);
    if (error) throw new Error(error.message);
    refresh();
  }, [user?.id, refresh]);

  return {
    blockedIds,
    blockedRows: data?.rows || [],
    isBlocked: useCallback((id) => Boolean(id) && blockedIds.has(id), [blockedIds]),
    block,
    unblock,
  };
}
