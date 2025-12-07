'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';
import {
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Calendar,
  Tag,
  Globe,
  Users as UsersIcon
} from 'lucide-react';

interface CreatorApplication {
  id: string;
  userId: string;
  user: {
    id: string;
    email: string;
  };
  displayName: string;
  bio: string;
  contentCategory: string;
  socialLinks: string;
  websiteUrl: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export default function CreatorApplicationsPage() {
  const { user } = useAuthStore();
  const { confirm } = useConfirm();
  const [applications, setApplications] = useState<CreatorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedApp, setSelectedApp] = useState<CreatorApplication | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const endpoint = filter === 'pending'
        ? '/admin/creator-applications/pending'
        : '/admin/creator-applications';

      const response = await api.get(endpoint);
      let apps = response.data.applications;

      // Filter by status if not 'all' or 'pending'
      if (filter !== 'all' && filter !== 'pending') {
        apps = apps.filter((app: CreatorApplication) =>
          app.status.toLowerCase() === filter
        );
      }

      setApplications(apps);
    } catch {
      showToast.error('Failed to load creator applications');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (appId: string) => {
    const confirmed = await confirm({
      title: 'Approve Application',
      message: 'Are you sure you want to approve this creator application?',
      confirmText: 'Approve',
      variant: 'info',
    });

    if (!confirmed) return;

    try {
      setProcessing(true);
      await api.post(`/admin/creator-applications/${appId}/approve`, {
        adminId: user?.id,
      });
      showToast.success('Application approved successfully!');
      fetchApplications();
      setSelectedApp(null);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to approve application');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (appId: string) => {
    const confirmed = await confirm({
      title: 'Reject Application',
      message: 'Are you sure you want to reject this application?',
      confirmText: 'Reject',
      variant: 'danger',
    });

    if (!confirmed) return;

    try {
      setProcessing(true);
      await api.post(`/admin/creator-applications/${appId}/reject`, {
        adminId: user?.id,
        reason: rejectionReason || 'Application does not meet requirements',
      });
      showToast.success('Application rejected');
      fetchApplications();
      setSelectedApp(null);
      setRejectionReason('');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to reject application');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </span>
        );
      case 'APPROVED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Creator Applications</h1>
          <p className="text-gray-400">Review and manage creator application requests</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'all'
                ? 'bg-[var(--accent-primary)] text-black font-medium'
                : 'bg-[var(--bg-secondary)] text-gray-300 hover:bg-[var(--bg-hover)]'
            }`}
          >
            All ({applications.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'pending'
                ? 'bg-[var(--accent-primary)] text-black font-medium'
                : 'bg-[var(--bg-secondary)] text-gray-300 hover:bg-[var(--bg-hover)]'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'approved'
                ? 'bg-[var(--accent-primary)] text-black font-medium'
                : 'bg-[var(--bg-secondary)] text-gray-300 hover:bg-[var(--bg-hover)]'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'rejected'
                ? 'bg-[var(--accent-primary)] text-black font-medium'
                : 'bg-[var(--bg-secondary)] text-gray-300 hover:bg-[var(--bg-hover)]'
            }`}
          >
            Rejected
          </button>
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="text-center py-12">
            <UsersIcon className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 text-lg">No applications found</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-[var(--bg-secondary)] rounded-lg p-6 border border-[var(--bg-hover)] hover:border-[var(--accent-primary)]/30 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-white">{app.displayName}</h3>
                      {getStatusBadge(app.status)}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Mail className="w-4 h-4" />
                        {app.user.email}
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Tag className="w-4 h-4" />
                        {app.contentCategory}
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Calendar className="w-4 h-4" />
                        {new Date(app.createdAt).toLocaleDateString()}
                      </div>
                      {app.websiteUrl && (
                        <div className="flex items-center gap-2 text-gray-400">
                          <Globe className="w-4 h-4" />
                          <a href={app.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-primary)] hover:underline">
                            Website
                          </a>
                        </div>
                      )}
                    </div>

                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">{app.bio}</p>

                    {app.rejectionReason && (
                      <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="text-sm text-red-400">
                          <strong>Rejection Reason:</strong> {app.rejectionReason}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions (only for PENDING) */}
                {app.status === 'PENDING' && (
                  <div className="flex gap-3 pt-4 border-t border-[var(--bg-hover)]">
                    <button
                      onClick={() => handleApprove(app.id)}
                      disabled={processing}
                      className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        setSelectedApp(app);
                        setRejectionReason('');
                      }}
                      disabled={processing}
                      className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Rejection Modal */}
        {selectedApp && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-[var(--bg-secondary)] rounded-xl p-6 max-w-md w-full border border-[var(--bg-hover)]">
              <h3 className="text-xl font-bold text-white mb-4">Reject Application</h3>
              <p className="text-gray-300 mb-4">
                Are you sure you want to reject <strong>{selectedApp.displayName}</strong>'s application?
              </p>
              
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Reason for rejection (optional)"
                className="w-full bg-[var(--bg-primary)] text-white rounded-lg p-3 mb-4 border border-[var(--bg-hover)] focus:border-[var(--accent-primary)] focus:outline-none resize-none"
                rows={4}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedApp(null);
                    setRejectionReason('');
                  }}
                  className="flex-1 px-4 py-2 bg-[var(--bg-hover)] hover:bg-gray-700 text-white rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReject(selectedApp.id)}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
