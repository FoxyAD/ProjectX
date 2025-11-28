'use client';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Users, AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import api from '@/lib/api';

export default function UserReportsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  const { data: reportsData, isLoading } = useQuery({
    queryKey: ['moderator-reports'],
    queryFn: async () => {
      const { data } = await api.get('/moderator/reports', {
        params: { status: 'pending', limit: 50, offset: 0 }
      });
      return data;
    },
  });

  const reports = reportsData?.items || [];

  if (isLoading) {
    return (
      <div className="px-6 py-6 max-w-[1760px] mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">Loading reports...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">User Reports</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Review reported users and content ({reports.length} pending)
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-[var(--bg-secondary)] rounded-xl">
          <Users className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No pending reports</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report: any) => (
            <div key={report.id} className="bg-[var(--bg-secondary)] rounded-xl p-6">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <div className="font-medium text-lg mb-2">
                    {report.reason.toUpperCase()} - {report.videoTitle || report.reportedUsername || 'Content'}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-3">{report.description}</p>
                  <div className="text-xs text-[var(--text-muted)]">
                    Reporter: {report.reporterUsername} • {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
