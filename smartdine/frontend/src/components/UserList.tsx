import React, { useEffect, useState } from 'react';
import { axiosAuthInstance } from '../api/axiosSetup';
import { User, Shield, UserCheck, UserX, RefreshCw, Trash2 } from 'lucide-react';
import { PaginationFooter } from './Pagination';
import toast from 'react-hot-toast';

interface UserData {
  id: number;
  username: string;
  email: string;
  role: string;
  phone_number: string;
  is_active: boolean;
  date_joined: string;
}

const ITEMS_PER_PAGE = 10;

const UserList: React.FC = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await axiosAuthInstance.get('/users/');
      setUsers(res.data);
    } catch {
      // toast removed for fetching
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await axiosAuthInstance.delete(`/users/${id}/`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted successfully');
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const filteredUsers = users.filter(u => {
    const q = search.toLowerCase();
    return (
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const getRoleBadge = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'staff':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-white/5';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-slate-100">User Management</h2>
          <p className="text-xs text-slate-500 mt-1">{users.length} registered users</p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-slate-900/50 border border-white/5 rounded-xl px-4 py-2 text-sm text-white outline-none focus:border-amber-500 transition-all placeholder:text-slate-600 w-64"
          />
          <button
            onClick={fetchUsers}
            className="flex items-center gap-2 glass px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-amber-500 transition-all border border-white/5"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      <div className="glass p-0 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-16 bg-slate-700/30 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-20 text-center">
            <UserX size={48} className="mx-auto text-slate-700 mb-4" />
            <p className="text-slate-500 font-bold">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {paginatedUsers.map(user => (
                  <tr key={user.id} className="hover:bg-white/[0.02] transition-all group">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-black text-xs border border-white/10 group-hover:border-amber-500/30 group-hover:text-amber-500 transition-all capitalize">
                        {user.username.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-100">{user.username}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{user.email || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${getRoleBadge(user.role)}`}>
                        <Shield size={10} /> {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.is_active ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                           <UserCheck size={12} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                           <UserX size={12} /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(user.date_joined).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="p-2 text-slate-500 hover:text-rose-500 transition-all"
                        title="Delete User"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              {totalPages > 1 && (
                <PaginationFooter
                  currentPage={currentPage}
                  totalPages={totalPages}
                  setCurrentPage={setCurrentPage}
                  colSpan={6}
                />
              )}
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserList;
