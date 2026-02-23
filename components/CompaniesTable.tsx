import React, { useEffect, useState } from 'react';
import { NewCompanyModal } from './NewCompanyModal';
import { ConfirmDialog } from './ConfirmDialog';
import { Toast } from './Toast';

interface Company {
    id: number;
    name: string;
    industry: string;
    website: string;
    phone: string;
    email: string;
    address: string;
    created_at: string;
}

interface CompaniesTableProps {
    searchQuery?: string;
}

interface ToastState {
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
}

export const CompaniesTable: React.FC<CompaniesTableProps> = ({ searchQuery = '' }) => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, companyId: null as number | null, companyName: '' });
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const fetchCompanies = () => {
        setLoading(true);
        fetch('/api/companies')
            .then(res => res.json())
            .then(data => {
                setCompanies(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch companies:', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToast({ show: true, message, type });
    };

    const handleAddCompany = (newCompany: Company) => {
        setCompanies([newCompany, ...companies]);
        setIsModalOpen(false);
    };

    const handleDeleteClick = (company: Company) => {
        setConfirmDialog({
            isOpen: true,
            companyId: company.id,
            companyName: company.name
        });
    };

    const handleConfirmDelete = async () => {
        if (confirmDialog.companyId === null) return;

        setDeletingId(confirmDialog.companyId);
        try {
            const response = await fetch(`/api/companies/${confirmDialog.companyId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setCompanies(companies.filter(c => c.id !== confirmDialog.companyId));
                showToast('Company deleted successfully', 'success');
            } else {
                showToast('Failed to delete company', 'error');
            }
        } catch (err) {
            console.error('Failed to delete company:', err);
            showToast('An error occurred while deleting', 'error');
        } finally {
            setDeletingId(null);
            setConfirmDialog({ isOpen: false, companyId: null, companyName: '' });
        }
    };

    // Filter companies based on search query
    const filteredCompanies = companies.filter(company => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            company.name.toLowerCase().includes(query) ||
            company.industry.toLowerCase().includes(query) ||
            (company.website && company.website.toLowerCase().includes(query)) ||
            company.email.toLowerCase().includes(query) ||
            (company.phone && company.phone.toLowerCase().includes(query)) ||
            company.address.toLowerCase().includes(query)
        );
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20 text-slate-400 font-medium">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
                Loading companies...
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold">Accounts / Companies</h3>
                    <p className="text-sm text-slate-500">Managing {searchQuery ? filteredCompanies.length : Math.min(companies.length, 2)} {searchQuery ? 'matching' : 'active'} enterprise accounts</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98]"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Add Company
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50">
                            <th className="py-4 px-6">Company Name</th>
                            <th className="py-4 px-2">Industry</th>
                            <th className="py-4 px-2">Website</th>
                            <th className="py-4 px-2">Contact</th>
                            <th className="py-4 px-2">Location</th>
                            <th className="py-4 px-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-50">
                        {filteredCompanies.slice(0, searchQuery ? filteredCompanies.length : 2).map((company) => (
                            <tr key={company.id} className="hover:bg-slate-50/80 group transition-colors">
                                <td className="py-4 px-6">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                                            {company.name.charAt(0)}
                                        </div>
                                        <span className="font-bold text-slate-800">{company.name}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-2">
                                    <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold">
                                        {company.industry}
                                    </span>
                                </td>
                                <td className="py-4 px-2 text-indigo-600 hover:underline cursor-pointer">
                                    {company.website}
                                </td>
                                <td className="py-4 px-2">
                                    <div className="flex flex-col">
                                        <span className="text-slate-700 font-medium text-xs">{company.email}</span>
                                        <span className="text-slate-400 text-[10px]">{company.phone}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-2 text-slate-500">
                                    {company.address}
                                </td>
                                <td className="py-4 px-2">
                                    <button
                                        onClick={() => handleDeleteClick(company)}
                                        disabled={deletingId === company.id}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                                        title="Delete company"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredCompanies.length === 0 && companies.length > 0 && (
                <div className="p-8 text-center text-slate-400">
                    No companies match your search. Try different keywords.
                </div>
            )}
            {companies.length === 0 && (
                <div className="p-20 text-center text-slate-400 italic">
                    No companies found. Add your first account to get started.
                </div>
            )}

            {/* Modal */}
            <NewCompanyModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddCompany}
                onSuccess={(message) => showToast(message, 'success')}
            />

            {/* Confirmation Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Delete Company?"
                message={`Are you sure you want to delete "${confirmDialog.companyName}"? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmDialog({ isOpen: false, companyId: null, companyName: '' })}
                isLoading={deletingId !== null}
            />

            {/* Toast Notification */}
            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ show: false, message: '', type: 'success' })}
                />
            )}
        </div>
    );
};
