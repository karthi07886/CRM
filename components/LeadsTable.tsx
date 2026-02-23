import React, { useState, useEffect } from 'react';

interface LeadsTableProps {
    searchQuery?: string;
}

export const LeadsTable: React.FC<LeadsTableProps> = ({ searchQuery = '' }) => {
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchLeads = async () => {
        try {
            const response = await fetch('/api/contacts');
            const data = await response.json();
            setLeads(data);
        } catch (err) {
            console.error('Failed to fetch leads', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, []);

const updateStatus = async (id: string, status: string) => {
        try {
            await fetch(`/api/contacts/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            fetchLeads();
        } catch (err) {
            console.error('Failed to update status', err);
        }
    };

    // Filter leads based on search query
    const filteredLeads = leads.filter(lead => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            (lead.name && lead.name.toLowerCase().includes(query)) ||
            (lead.company && lead.company.toLowerCase().includes(query)) ||
            (lead.subject && lead.subject.toLowerCase().includes(query)) ||
            (lead.message && lead.message.toLowerCase().includes(query)) ||
            (lead.email && lead.email.toLowerCase().includes(query)) ||
            (lead.phone && lead.phone.toLowerCase().includes(query))
        );
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
<div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Leads & Inquiries</h2>
                    <p className="text-sm text-slate-500">{searchQuery ? `Showing ${filteredLeads.length} matching results` : 'Manage incoming inquiries from your contact form'}</p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
                    {searchQuery ? filteredLeads.length : leads.length} {searchQuery ? 'Matching' : 'Total'} Leads
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                            <th className="py-4 px-6">Name</th>
                            <th className="py-4 px-6">Company</th>
                            <th className="py-4 px-6">Subject</th>
                            <th className="py-4 px-6">Status</th>
                            <th className="py-4 px-6">Date</th>
                            <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                    </thead>
<tbody className="divide-y divide-slate-100">
                        {filteredLeads.map((lead) => (
                            <tr key={lead.id || lead._id} className="hover:bg-slate-50 transition-colors group">
                                <td className="py-4 px-6">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-900">{lead.name}</span>
                                        <span className="text-xs text-slate-500">{lead.email}</span>
                                        <span className="text-[10px] text-slate-400 mt-0.5">{lead.phone}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-6 text-sm text-slate-600">{lead.company || '—'}</td>
                                <td className="py-4 px-6">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-slate-700">{lead.subject || 'No Subject'}</span>
                                        <span className="text-xs text-slate-400 truncate max-w-xs">{lead.message}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${lead.status === 'new' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                                            lead.status === 'contacted' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                                lead.status === 'converted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                    'bg-slate-50 text-slate-600 border border-slate-100'
                                        }`}>
                                        {lead.status}
                                    </span>
                                </td>
                                <td className="py-4 px-6 text-xs text-slate-500">
                                    {new Date(lead.created_at || lead.createdAt).toLocaleDateString()}
                                </td>
                                <td className="py-4 px-6 text-right">
                                    <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => updateStatus(lead.id || lead._id, 'contacted')}
                                            className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors"
                                            title="Mark as Contacted"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => updateStatus(lead.id || lead._id, 'converted')}
                                            className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-colors"
                                            title="Mark as Converted"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {leads.length === 0 && (
                    <div className="p-12 text-center">
                        <p className="text-slate-400">No leads found yet.</p>
                    </div>
)}
            </div>
            {filteredLeads.length === 0 && leads.length > 0 && (
                <div className="p-12 text-center">
                    <p className="text-slate-400">No leads match your search. Try different keywords.</p>
                </div>
            )}
        </div>
    );
};
