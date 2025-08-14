'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Database } from '@/lib/database.types';
import { useActivityLogsRealtime, useTeamStatusRealtime, useUserStatsRealtime } from '@/lib/hooks/use-realtime';

type Tables = Database['public']['Tables'];

interface RealtimeContextType {
  // Latest activity
  latestActivity: Tables['activity_logs']['Row'] | null;
  
  // Team member statuses
  teamMemberStatuses: Map<string, {
    status: 'online' | 'away' | 'offline';
    currentActivity?: string;
    lastSeen: Date;
  }>;
  
  // User stats
  currentStats: {
    totalTime: number;
    productiveTime: number;
    focusScore: number;
    totalActivities: number;
  };
  
  // Activity feed
  recentActivities: Tables['activity_logs']['Row'][];
  
  // Methods
  refreshStats: () => Promise<void>;
  addActivity: (activity: Tables['activity_logs']['Row']) => void;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within RealtimeProvider');
  }
  return context;
}

interface RealtimeProviderProps {
  children: React.ReactNode;
  user: User;
  teamId?: string;
}

export function RealtimeProvider({ children, user, teamId }: RealtimeProviderProps) {
  const supabase = createClientComponentClient<Database>();
  
  // State
  const [latestActivity, setLatestActivity] = useState<Tables['activity_logs']['Row'] | null>(null);
  const [teamMemberStatuses, setTeamMemberStatuses] = useState<Map<string, any>>(new Map());
  const [currentStats, setCurrentStats] = useState({
    totalTime: 0,
    productiveTime: 0,
    focusScore: 0,
    totalActivities: 0
  });
  const [recentActivities, setRecentActivities] = useState<Tables['activity_logs']['Row'][]>([]);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, [user.id]);

  const loadInitialData = async () => {
    // Load today's stats
    const today = new Date().toISOString().split('T')[0];
    const { data: stats } = await supabase
      .from('user_daily_stats')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .single();

    if (stats) {
      setCurrentStats({
        totalTime: stats.total_time || 0,
        productiveTime: stats.productive_time || 0,
        focusScore: stats.focus_score || 0,
        totalActivities: stats.total_activities || 0
      });
    }

    // Load recent activities
    const { data: activities } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (activities) {
      setRecentActivities(activities);
    }

    // Load team member statuses if teamId provided
    if (teamId) {
      const { data: members } = await supabase
        .from('team_members')
        .select('*')
        .eq('team_id', teamId);

      if (members) {
        const statusMap = new Map();
        members.forEach(member => {
          statusMap.set(member.user_id, {
            status: member.status || 'offline',
            currentActivity: member.current_activity,
            lastSeen: new Date(member.last_seen || member.created_at)
          });
        });
        setTeamMemberStatuses(statusMap);
      }
    }
  };

  // Refresh stats
  const refreshStats = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data: stats } = await supabase
      .from('user_daily_stats')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .single();

    if (stats) {
      setCurrentStats({
        totalTime: stats.total_time || 0,
        productiveTime: stats.productive_time || 0,
        focusScore: stats.focus_score || 0,
        totalActivities: stats.total_activities || 0
      });
    }
  }, [user.id, supabase]);

  // Add activity to feed
  const addActivity = useCallback((activity: Tables['activity_logs']['Row']) => {
    setLatestActivity(activity);
    setRecentActivities(prev => [activity, ...prev.slice(0, 9)]);
    
    // Update stats
    setCurrentStats(prev => ({
      ...prev,
      totalActivities: prev.totalActivities + 1,
      totalTime: prev.totalTime + (activity.duration || 0),
      productiveTime: activity.is_productive 
        ? prev.productiveTime + (activity.duration || 0)
        : prev.productiveTime
    }));
  }, []);

  // Set up real-time subscriptions
  useActivityLogsRealtime(user.id, (activity) => {
    console.log('New activity received:', activity);
    addActivity(activity);
  });

  useUserStatsRealtime(user.id, (stats) => {
    console.log('Stats updated:', stats);
    setCurrentStats({
      totalTime: stats.total_time || 0,
      productiveTime: stats.productive_time || 0,
      focusScore: stats.focus_score || 0,
      totalActivities: stats.total_activities || 0
    });
  });

  if (teamId) {
    useTeamStatusRealtime(teamId, (member) => {
      console.log('Team member status updated:', member);
      setTeamMemberStatuses(prev => {
        const newMap = new Map(prev);
        newMap.set(member.user_id, {
          status: member.status || 'offline',
          currentActivity: member.current_activity,
          lastSeen: new Date(member.last_seen || member.updated_at)
        });
        return newMap;
      });
    });
  }

  const value: RealtimeContextType = {
    latestActivity,
    teamMemberStatuses,
    currentStats,
    recentActivities,
    refreshStats,
    addActivity
  };

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
}
