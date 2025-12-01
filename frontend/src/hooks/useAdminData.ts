import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';

interface DashboardStats {
  totalUsers: number;
  totalVideos: number;
  readyVideos: number;
  processingVideos: number;
  failedVideos: number;
  storageUsed: string;
}

interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: string;
}

// Backend API response format
interface BackendStatsResponse {
  videos: {
    total: number;
    ready: number;
    processing: number;
    failed: number;
  };
  users: {
    total: number;
    admins: number;
    regular: number;
  };
}

export function useAdminData(isEnabled: boolean) {
  // Fetch dashboard stats
  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery<DashboardStats>({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const { data } = await api.get<BackendStatsResponse>('/admin/dashboard/stats');
      // Transform backend format to frontend format
      // Calculate storage (rough estimate: 500MB per video average)
      const storageGB = ((data.videos.ready || 0) * 0.5).toFixed(1);
      return {
        totalUsers: data.users.total,
        totalVideos: data.videos.total,
        readyVideos: data.videos.ready,
        processingVideos: data.videos.processing,
        failedVideos: data.videos.failed || 0,
        storageUsed: `${storageGB} GB`,
      };
    },
    enabled: isEnabled,
  });

  // Fetch users
  const {
    data: usersData,
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', {
        params: { limit: 20, offset: 0 },
      });
      return data;
    },
    enabled: isEnabled,
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await api.delete(`/admin/users/${userId}`);
    },
    onSuccess: () => {
      refetchUsers();
      refetchStats();
    },
  });

  // Change role mutation
  const changeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      await api.put(`/admin/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      refetchUsers();
    },
  });

  const users: User[] = usersData?.users || [];

  return {
    stats,
    statsLoading,
    users,
    usersLoading,
    deleteUser: deleteUserMutation.mutate,
    changeRole: changeRoleMutation.mutate,
    isDeleting: deleteUserMutation.isPending,
    isChangingRole: changeRoleMutation.isPending,
  };
}
