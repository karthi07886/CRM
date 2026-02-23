import React, { useEffect, useState } from 'react';

interface Deal {
    id: number;
    name: string;
    amount: number;
    status: string;
    date: string;
    owner_initials: string;
    company_id?: number;
    created_at: string;
}

interface DealsTableProps {
    searchQuery?: string;
    filterStatus?: string;
}

export const DealsTable: React.FC<DealsTableProps> = ({ searchQuery = '', filterStatus = '' }) => {
    const [deals, setDeals] = useState<Deal[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDeals = () => {
        setLoading(true);
        fetch('/api/deals')
            .then(res => res.json())
            .then(data => {
                setDeals(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch deals:', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchDeals();
    }, []);

    // Filter deals based on search query and status
    const filteredDeals = deals.filter(deal => {
        const matchesSearch = !searchQuery || 
            deal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            deal.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
            deal.owner_initials.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = !filterStatus || deal.status === filterStatus;
        
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'closed won':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'closed lost':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'open':
                return 'bg-sky-50 text-sky-700 border-sky-200';
            case 'in progress':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'negotiation':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'discovery':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'closing':
                return 'bg-indigo-50 text-indigo-700 border-indigo-200';
            default:
                return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20 text-slate-400 font-medium">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
                Loading deals...
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50">
                <div>
                    <h3 className="text-xl font-bold">Pipeline Deals</h3>
                    <p className="text-sm text-slate-500">
                        {filterStatus ? `Showing ${filteredDeals.length} ${filterStatus} deals` : `Showing ${filteredDeals.length} of ${deals.length} deals`}
                    </p>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50">
                            <th className="py-4 px-6">Deal Name</th>
                            <th className="py-4 px-2">Amount</th>
                            <th className="py-4 px-2">Status</th>
                            <th className="py-4 px-2">Expected Close</th>
                            <th className="py-4 px-2">Owner</th>
                            <th className="py-4 px-2">Progress</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-50">
                        {filteredDeals.map((deal) => (
                            <tr key={deal.id} className="hover:bg-slate-50/80 group transition-colors">
                                <td className="py-4 px-6">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                                            {deal.name.charAt(0)}
                                        </div>
                                        <span className="font-bold text-slate-800">{deal.name}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-2 font-bold text-slate-800">
                                    ${(deal.amount / 1000).toFixed(1)}K
                                </td>
                                <td className="py-4 px-2">
                                    <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusColor(deal.status)}`}>
                                        {deal.status}
                                    </span>
                                </td>
                                <td className="py-4 px-2 text-slate-500">
                                    {new Date(deal.date).toLocaleDateString()}
                                </td>
                                <td className="py-4 px-2">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                                        {deal.owner_initials}
                                    </div>
                                </td>
                                <td className="py-4 px-2">
                                    <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                deal.status.toLowerCase().includes('closed won') ? 'w-full bg-emerald-500' :
                                                deal.status.toLowerCase().includes('closed lost') ? 'w-full bg-rose-500' :
                                                deal.status.toLowerCase().includes('negotiation') ? 'w-3/4 bg-amber-500' :
                                                deal.status.toLowerCase().includes('closing') ? 'w-5/6 bg-indigo-500' :
                                                deal.status.toLowerCase().includes('discovery') ? 'w-1/4 bg-sky-500' :
                                                'w-1/2 bg-slate-400'
                                            }`}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredDeals.length === 0 && deals.length > 0 && (
                <div className="p-8 text-center text-slate-400">
                    No deals match your filter. Try different criteria.
                </div>
            )}
            {deals.length === 0 && (
                <div className="p-20 text-center text-slate-400 italic">
                    No deals found. Create your first deal to get started.
                </div>
            )}
        </div>
    );
};