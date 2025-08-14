import { useEffect, useRef } from 'react';
import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Database } from '@/lib/database.types';

type Tables = Database['public']['Tables'];
type TableName = keyof Tables;

interface UseRealtimeOptions<T extends TableName> {
  table: T;
  filter?: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
  onInsert?: (payload: Tables[T]['Row']) => void;
  onUpdate?: (payload: Tables[T]['Row']) => void;
  onDelete?: (payload: Tables[T]['Row']) => void;
  onChange?: (payload: RealtimePostgresChangesPayload<Tables[T]['Row']>) => void;
}

export function useRealtime<T extends TableName>(options: UseRealtimeOptions<T>) {
  const {
    table,
    filter,
    event = '*',
    onInsert,
    onUpdate,
    onDelete,
    onChange
  } = options;

  const supabase = createClientComponentClient<Database>();
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    // Create unique channel name
    const channelName = `realtime:${table}:${filter || 'all'}:${Date.now()}`;

    // Set up the subscription
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event,
          schema: 'public',
          table,
          filter
        },
        (payload: RealtimePostgresChangesPayload<Tables[T]['Row']>) => {
          // Handle general change callback
          if (onChange) {
            onChange(payload);
          }

          // Handle specific event callbacks
          switch (payload.eventType) {
            case 'INSERT':
              if (onInsert && payload.new) {
                onInsert(payload.new as Tables[T]['Row']);
              }
              break;
            case 'UPDATE':
              if (onUpdate && payload.new) {
                onUpdate(payload.new as Tables[T]['Row']);
              }
              break;
            case 'DELETE':
              if (onDelete && payload.old) {
                onDelete(payload.old as Tables[T]['Row']);
              }
              break;
          }
        }
      );

    // Subscribe to the channel
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(`Subscribed to ${table} table changes`);
      } else if (status === 'CHANNEL_ERROR') {
        console.error(`Error subscribing to ${table} table changes`);
      }
    });

    channelRef.current = channel;

    // Cleanup on unmount
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [supabase, table, filter, event, onInsert, onUpdate, onDelete, onChange]);

  return channelRef.current;
}

// Hook for activity logs real-time updates
export function useActivityLogsRealtime(
  userId: string,
  onNewActivity?: (activity: Tables['activity_logs']['Row']) => void
) {
  return useRealtime({
    table: 'activity_logs',
    filter: `user_id=eq.${userId}`,
    event: 'INSERT',
    onInsert: onNewActivity
  });
}

// Hook for team status real-time updates
export function useTeamStatusRealtime(
  teamId: string,
  onStatusChange?: (member: Tables['team_members']['Row']) => void
) {
  return useRealtime({
    table: 'team_members',
    filter: `team_id=eq.${teamId}`,
    event: 'UPDATE',
    onUpdate: onStatusChange
  });
}

// Hook for user stats real-time updates
export function useUserStatsRealtime(
  userId: string,
  onStatsUpdate?: (stats: Tables['user_daily_stats']['Row']) => void
) {
  const today = new Date().toISOString().split('T')[0];
  
  return useRealtime({
    table: 'user_daily_stats',
    filter: `user_id=eq.${userId},date=eq.${today}`,
    event: '*',
    onChange: (payload) => {
      if ((payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') && payload.new) {
        onStatsUpdate?.(payload.new as Tables['user_daily_stats']['Row']);
      }
    }
  });
}
