"use client";

import { useState, useEffect } from "react";
import { Search, ShieldAlert, ShieldCheck, Mail, RefreshCw, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

// ✅ Shared type matching the server contract
export type UserData = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isBanned: boolean;
  createdAt: Date;
  totalXp: number;
  quizzesTaken: number;
};

export default function UserManagementClient({ initialUsers }: { initialUsers: UserData[] }) {
  const router = useRouter();
  
  const [users, setUsers] = useState<UserData[]>(initialUsers);
  
  // ✅ FIX: Next.js App Router State Sync
  // Jab `router.refresh()` call hota hai, server naye `initialUsers` bhejta hai. 
  // Ye useEffect ensure karta hai ki naya data UI me reflect ho jaye.
  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL"); // ALL, ACTIVE, BANNED
  
  // Per-user loading state to prevent double-clicks & race conditions
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Global UI Feedback replacing primitive alert()
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Bulk Mail State
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);
  const [mailForm, setMailForm] = useState({ subject: "", message: "", target: "ALL" });
  const [isSending, setIsSending] = useState(false);

  // Custom Reset Progress Modal State
  const [resetModal, setResetModal] = useState({ isOpen: false, userId: "", userName: "", xp: 0 });

  // Helper for UI messages
  const showMessage = (type: "error" | "success", text: string) => {
    if (type === "error") setErrorMessage(text);
    if (type === "success") setSuccessMessage(text);
    setTimeout(() => {
      setErrorMessage("");
      setSuccessMessage("");
    }, 4000);
  };

  // Filter Logic (Client-side)
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "ALL" ? true : filter === "BANNED" ? user.isBanned : !user.isBanned;
    return matchesSearch && matchesFilter;
  });

  // BAN / UNBAN LOGIC
  const handleToggleBan = async (userId: string, currentStatus: boolean) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'UNBAN' : 'BAN'} this user?`)) return;
    
    setProcessingId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBanned: !currentStatus })
      });
      
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to update user status.");
      
      // Functional state update for immediate UI response
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: !currentStatus } : u));
      showMessage("success", `User successfully ${currentStatus ? 'unbanned' : 'banned'}.`);
      
      // Sync with server database
      router.refresh();
    } catch (error: any) {
      console.error(error);
      showMessage("error", error.message);
    } finally {
      setProcessingId(null);
    }
  };

  // RESET PROGRESS LOGIC
  const handleConfirmReset = async () => {
    if (!resetModal.userId) return;
    
    setProcessingId(resetModal.userId);
    try {
      // Changed to POST and explicit RESTful endpoint
      const res = await fetch(`/api/admin/users/${resetModal.userId}/reset-progress`, { 
        method: "POST" 
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset user progress.");
      
      // Functional state update
      setUsers(prev => prev.map(u => u.id === resetModal.userId ? { ...u, totalXp: 0, quizzesTaken: 0 } : u));
      showMessage("success", "User progress has been completely reset.");
      setResetModal({ isOpen: false, userId: "", userName: "", xp: 0 });
      
      router.refresh();
    } catch (error: any) {
      console.error(error);
      showMessage("error", error.message);
    } finally {
      setProcessingId(null);
    }
  };

  // BULK EMAIL LOGIC
  const handleSendBulkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mailForm)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to queue emails.");
      
      showMessage("success", "Announcement emails have been successfully queued for dispatch!");
      setIsMailModalOpen(false);
      setMailForm({ subject: "", message: "", target: "ALL" });
    } catch (error: any) {
      console.error(error);
      showMessage("error", error.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10">
      
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* HEADER & ACTIONS */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#131A29]/80 border border-white/10 p-6 rounded-3xl backdrop-blur-md shadow-2xl">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white">Student Management</h1>
            <p className="text-sm text-gray-400 mt-1">Displaying {filteredUsers.length} students matching criteria.</p>
          </div>
          
          <button 
            type="button" 
            onClick={() => setIsMailModalOpen(true)}
            className="bg-[#4F9DDE] text-[#0B0F17] font-bold px-5 py-2.5 rounded-xl hover:shadow-[0_0_20px_rgba(79,157,222,0.4)] transition-all flex items-center gap-2"
          >
            <Mail className="w-5 h-5" /> Dispatch Announcements
          </button>
        </div>

        {/* FEEDBACK NOTICES */}
        {errorMessage && (
          <div role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{errorMessage}</p>
          </div>
        )}
        {successMessage && (
          <div role="status" className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{successMessage}</p>
          </div>
        )}

        {/* SEARCH & FILTERS */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              aria-label="Search users by name or email"
              placeholder="Search by name or email..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#131A29] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-[#4F9DDE] transition-colors"
            />
          </div>
          <div className="flex bg-[#131A29] border border-white/10 rounded-xl p-1">
            {["ALL", "ACTIVE", "BANNED"].map((f) => (
              <button 
                key={f}
                type="button" 
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === f ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* USERS TABLE */}
        <div className="bg-[#131A29] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-white/10 bg-[#0B0F17]/50 text-xs uppercase tracking-wider text-gray-400">
                  <th className="p-4 font-bold">Student Info</th>
                  <th className="p-4 font-bold">Progress (XP)</th>
                  <th className="p-4 font-bold">Joined Date</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-500">No students found matching your criteria.</td></tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                      
                      {/* Identity */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
                            {user.image ? <img src={user.image} alt={user.name} referrerPolicy="no-referrer" /> : <span className="text-[#4F9DDE] font-bold">{user.name.charAt(0)}</span>}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Progress */}
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-[#4F9DDE] font-black text-sm">{user.totalXp} XP</span>
                          <span className="text-xs text-gray-500">{user.quizzesTaken} Quizzes</span>
                        </div>
                      </td>

                      {/* Joined Date */}
                      <td className="p-4 text-sm text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        {user.isBanned ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
                            <ShieldAlert className="w-3 h-3" /> Suspended
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            type="button" 
                            disabled={processingId === user.id}
                            onClick={() => setResetModal({ isOpen: true, userId: user.id, userName: user.name, xp: user.totalXp })}
                            className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-[#4F9DDE]/20 hover:text-[#4F9DDE] transition-colors disabled:opacity-50"
                            title="Reset User Progress"
                          >
                            {processingId === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                          </button>
                          <button 
                            type="button" 
                            disabled={processingId === user.id}
                            onClick={() => handleToggleBan(user.id, user.isBanned)}
                            className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${user.isBanned ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'}`}
                            title={user.isBanned ? "Unban User" : "Suspend User"}
                          >
                            {processingId === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : user.isBanned ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CUSTOM RESET MODAL FOR DESTRUCTIVE ACTIONS */}
      {resetModal.isOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="reset-modal-title" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#131A29] border border-red-500/20 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative p-6 md:p-8">
            <button 
              type="button" 
              aria-label="Cancel reset"
              onClick={() => setResetModal({ isOpen: false, userId: "", userName: "", xp: 0 })} 
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 text-red-500 mb-4">
              <ShieldAlert className="w-8 h-8" />
              <h2 id="reset-modal-title" className="text-xl font-black">Reset Progress?</h2>
            </div>
            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
              You are about to permanently erase all Quiz attempts and <strong className="text-white">{resetModal.xp} XP</strong> for <strong className="text-[#4F9DDE]">{resetModal.userName}</strong>.
            </p>
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl mb-6">
              <p className="text-xs text-red-400 font-bold uppercase tracking-wider">Warning: This action cannot be undone.</p>
            </div>
            <div className="flex gap-3">
              <button 
                type="button" 
                onClick={() => setResetModal({ isOpen: false, userId: "", userName: "", xp: 0 })}
                className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                disabled={processingId === resetModal.userId}
                onClick={handleConfirmReset}
                className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white font-black hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
              >
                {processingId === resetModal.userId ? <Loader2 className="w-5 h-5 animate-spin" /> : "Erase Data"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK NOTIFICATION MODAL */}
      {isMailModalOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="mail-modal-title" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#131A29] border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative">
            <button 
              type="button" 
              aria-label="Close announcement dialog" 
              onClick={() => setIsMailModalOpen(false)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="p-6 md:p-8">
              <h2 id="mail-modal-title" className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#4F9DDE]" /> Queue Announcement
              </h2>
              <p className="text-sm text-gray-400 mb-6">Queue an email dispatch for your students.</p>

              <form onSubmit={handleSendBulkEmail} className="space-y-4">
                <div>
                  <label htmlFor="mail-target" className="block text-xs font-bold text-gray-400 uppercase mb-2">Target Audience</label>
                  <select 
                    id="mail-target"
                    value={mailForm.target} 
                    onChange={e => setMailForm(prev => ({...prev, target: e.target.value}))}
                    className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#4F9DDE]"
                  >
                    <option value="ALL">All Registered Students</option>
                    <option value="ACTIVE">Only Active Students</option>
                    {/* ✅ FIX: Synced Dropdown with Backend API allowed enums */}
                    <option value="BANNED">Only Suspended Students</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="mail-subject" className="block text-xs font-bold text-gray-400 uppercase mb-2">Email Subject</label>
                  <input 
                    id="mail-subject"
                    type="text" 
                    required 
                    maxLength={150} 
                    value={mailForm.subject} 
                    onChange={e => setMailForm(prev => ({...prev, subject: e.target.value}))}
                    placeholder="e.g. New Python Course is Live!"
                    className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#4F9DDE]"
                  />
                </div>
                <div>
                  <label htmlFor="mail-body" className="block text-xs font-bold text-gray-400 uppercase mb-2">Message Body</label>
                  <textarea 
                    id="mail-body"
                    required 
                    maxLength={5000} 
                    rows={4} 
                    value={mailForm.message} 
                    onChange={e => setMailForm(prev => ({...prev, message: e.target.value}))}
                    placeholder="Write your announcement here..."
                    className="w-full bg-[#0B0F17] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#4F9DDE] resize-none"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={isSending} 
                  className="w-full bg-[#4F9DDE] text-[#0B0F17] font-bold py-3.5 rounded-xl hover:shadow-[0_0_20px_rgba(79,157,222,0.4)] transition-all mt-2 disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  {isSending ? "Queueing Emails..." : "Dispatch Emails"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}