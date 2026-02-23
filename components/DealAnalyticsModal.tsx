import React, { useEffect, useState } from 'react';

interface DealAnalyticsData {
    averageDealSize: number;
    totalDeals: number;
    totalRevenue: number;
    previousQuarterAverage: number;
    dealSizes: number[];
    percentageChange: number;
}

interface DealAnalyticsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const DealAnalyticsModal: React.FC<DealAnalyticsModalProps> = ({ isOpen, onClose }) => {
    const [data, setData] = useState<DealAnalyticsData | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            fetch('/api/analytics/deals')
                .then(res => res.json())
                .then(data => {
                    setData(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error('Failed to fetch deal analytics:', err);
                    setLoading(false);
                });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const getChartHeight = (value: number, max: number) => {
        if (max === 0) return 0;
        return (value / max) * 100;
    };

    const maxDeal = data?.dealSizes ? Math.max(...data.dealSizes) : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">Deal Size Analytics</h2>
                            <p className="text-sm text-slate-500 mt-1">Comprehensive analysis of your deal pipeline</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white rounded-full text-slate-400 hover:text-slate-600 transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    ) : data ? (
                        <>
                            {/* Key Metrics */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                                    <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Average Deal Size</p>
                                    <h3 className="text-2xl font-bold text-indigo-900">
                                        ${(data.averageDealSize / 1000).toFixed(1)}K
                                    </h3>
                                    <p className="text-xs text-indigo-700 mt-1">Based on {data.totalDeals} deals</p>
                                </div>

                                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                                    <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">Total Revenue</p>
                                    <h3 className="text-2xl font-bold text-emerald-900">
                                        ${(data.totalRevenue / 1000000).toFixed(2)}M
                                    </h3>
                                    <p className="text-xs text-emerald-700 mt-1">All deals combined</p>
                                </div>

                                <div className={`${data.percentageChange >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border rounded-xl p-4`}>
                                    <p className={`text-xs font-semibold ${data.percentageChange >= 0 ? 'text-green-600' : 'text-red-600'} uppercase tracking-wider mb-1`}>
                                        Quarterly Change
                                    </p>
                                    <h3 className={`text-2xl font-bold ${data.percentageChange >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                                        {data.percentageChange >= 0 ? '+' : ''}{data.percentageChange.toFixed(1)}%
                                    </h3>
                                    <p className={`text-xs ${data.percentageChange >= 0 ? 'text-green-700' : 'text-red-700'} mt-1`}>
                                        vs previous quarter
                                    </p>
                                </div>
                            </div>

                            {/* Deal Size Distribution Chart */}
                            <div>
                                <h3 className="text-lg font-bold mb-4 text-slate-900">Deal Size Distribution</h3>
                                <div className="flex items-end space-x-2 h-48 bg-slate-50 p-4 rounded-xl">
                                    {data.dealSizes && data.dealSizes.length > 0 ? (
                                        data.dealSizes.slice(0, 12).map((size, idx) => (
                                            <div
                                                key={idx}
                                                className="flex-1 flex flex-col items-center group"
                                                title={`${(size / 1000).toFixed(1)}K`}
                                            >
                                                <div className="relative w-full flex items-end justify-center flex-1">
                                                    <div
                                                        className="w-full bg-gradient-to-t from-indigo-500 to-indigo-400 rounded-t-lg transition-all group-hover:from-indigo-600 group-hover:to-indigo-500 cursor-pointer"
                                                        style={{
                                                            height: `${getChartHeight(size, maxDeal)}%`,
                                                            minHeight: '4px'
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-[10px] text-slate-500 mt-2 w-full text-center truncate">
                                                    {(size / 1000).toFixed(0)}K
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="flex-1 flex items-center justify-center text-slate-400">
                                            No data available
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Summary Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Total Deals</p>
                                    <p className="text-2xl font-bold text-slate-900">{data.totalDeals}</p>
                                </div>
                                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Min Deal Size</p>
                                    <p className="text-2xl font-bold text-slate-900">
                                        {data.dealSizes && data.dealSizes.length > 0 ? `$${(Math.min(...data.dealSizes) / 1000).toFixed(1)}K` : 'N/A'}
                                    </p>
                                </div>
                                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Max Deal Size</p>
                                    <p className="text-2xl font-bold text-slate-900">
                                        {data.dealSizes && data.dealSizes.length > 0 ? `$${(Math.max(...data.dealSizes) / 1000).toFixed(1)}K` : 'N/A'}
                                    </p>
                                </div>
                                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Previous Avg</p>
                                    <p className="text-2xl font-bold text-slate-900">
                                        ${(data.previousQuarterAverage / 1000).toFixed(1)}K
                                    </p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="py-12 text-center text-slate-400">
                            Failed to load analytics data
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-all"
                    >
                        Close
                    </button>
                    <button
                        className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all flex items-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M8 16.5a1 1 0 01-1-1v-5a1 1 0 111 1v5a1 1 0 01-1 1zm7-7a1 1 0 11-2 0 1 1 0 012 0z" />
                        </svg>
                        Export PDF
                    </button>
                </div>
            </div>
        </div>
    );
};