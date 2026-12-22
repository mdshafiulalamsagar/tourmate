import { useEffect, useState } from 'react';

import { getUsersByIds } from '@/features/auth/services/userService';
import type { UserProfile } from '@/features/auth/services/userService';

/**
 * Loads user profiles for the given member ids.
 * Preserves the order of the member ids so the leader appears first.
 * Missing profiles are replaced with a placeholder entry.
 */
export function useRoomMembers(memberIds: string[] | undefined) {
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  // Use a stable string key so the effect only re-runs when
  // the actual list of member ids changes.
  const memberIdsKey = (memberIds ?? []).join(',');

  useEffect(() => {
    let cancelled = false;

    if (!memberIds || memberIds.length === 0) {
      setMembers([]);
      return;
    }

    setLoading(true);

    getUsersByIds(memberIds)
      .then((profiles) => {
        if (cancelled) return;

        const byId = new Map(profiles.map((profile) => [profile.uid, profile]));
        const ordered = memberIds.map<UserProfile>((id) => {
          return (
            byId.get(id) ?? {
              uid: id,
              displayName: 'Unknown member',
              email: '',
              photoURL: '',
              createdAt: null,
              updatedAt: null,
            }
          );
        });

        setMembers(ordered);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberIdsKey]);

  return { members, loading };
}