import { Users, Shield, ShieldOff, Trash2, Loader2 } from 'lucide-react';

interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: string;
}

interface Props {
  users: User[];
  isLoading: boolean;
  onDeleteUser: (userId: string) => void;
  onToggleRole: (userId: string, currentRole: string) => void;
  isDeleting: boolean;
  isChangingRole: boolean;
}

export function UserListTable({
  users,
  isLoading,
  onDeleteUser,
  onToggleRole,
  isDeleting,
  isChangingRole,
}: Props) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Users className="w-16 h-16 text-[var(--text-muted)] mb-4" />
        <p className="text-sm text-[var(--text-secondary)]">No users found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--bg-hover)]">
            <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Email
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Username
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Role
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Joined
            </th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] transition-colors"
            >
              <td className="py-3 px-4 text-sm">{user.email}</td>
              <td className="py-3 px-4 text-sm font-medium">
                {user.username || '—'}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                    user.role === 'ADMIN'
                      ? 'bg-[rgba(34,211,238,0.15)] text-[var(--accent-primary)] border border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {user.role === 'ADMIN' ? (
                    <Shield className="w-3 h-3" />
                  ) : (
                    <ShieldOff className="w-3 h-3" />
                  )}
                  {user.role}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-[var(--text-secondary)]">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
              <td className="py-3 px-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => onToggleRole(user.id, user.role)}
                    disabled={isChangingRole}
                    className="p-2 hover:bg-[var(--bg-elevated)] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title={
                      user.role === 'ADMIN'
                        ? 'Demote to User'
                        : 'Promote to Admin'
                    }
                  >
                    {user.role === 'ADMIN' ? (
                      <ShieldOff className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <Shield className="w-4 h-4 text-[var(--accent-primary)]" />
                    )}
                  </button>
                  <button
                    onClick={() => onDeleteUser(user.id)}
                    disabled={isDeleting}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete User"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
