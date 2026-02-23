
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MetricCard } from './components/MetricCard';
import { CircularProgress } from './components/CircularProgress';
import { NewDealModal } from './components/NewDealModal';
import { CompaniesTable } from './components/CompaniesTable';
import { ModernCRMLogin } from './components/ModernCRMLogin';
import { ModernCRMSignup } from './components/ModernCRMSignup';
import { SaaSSignup } from './components/SaaSSignup';
import { LeadsTable } from './components/LeadsTable';
import { ContactForm } from './components/ContactForm';
import { ApplicationsTable } from './components/ApplicationsTable';
import { ZeroPrizeApplicationForm } from './components/ZeroPrizeApplicationForm';
import { DealsTable } from './components/DealsTable';
import { DealAnalyticsModal } from './components/DealAnalyticsModal';
import { Toast } from './components/Toast';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import { Deal, Recommendation, Transition, HealthScore } from './types';

// Mock Data
const INITIAL_METRICS = {
  totalRevenue: "$2.84M",
  closedDealsCount: "14 Deals",
  pipelineRevenue: "$840.5K",
  pipelineDealsCount: "6 Active Deals"
};

const INITIAL_HEALTH_SCORES: HealthScore[] = [
  { label: 'Overall', value: 84, color: '#4f46e5' },
  { label: 'Value', value: 92, color: '#10b981' },
  { label: 'Intent', value: 76, color: '#f59e0b' },
  { label: 'Engagement', value: 81, color: '#6366f1' },
];

const INITIAL_TRANSITIONS: Transition[] = [
  { from: 'Moderately Engaged', to: 'Highly Engaged', date: '2 days ago' },
  { from: 'About to Sleep', to: 'Loyal Customer', date: '1 month ago' },
];

const INITIAL_CLOSED_DEALS: any[] = [
  { id: 'DEAL-904', amount: 125000, date: 'Oct 12', success: true, name: 'Core Platform v2' },
  { id: 'DEAL-882', amount: 45000, date: 'Sep 28', success: true, name: 'Security Audit Pack' },
  { id: 'DEAL-861', amount: 92000, date: 'Sep 15', success: true, name: 'Enterprise Connect' },
];

const INITIAL_ONGOING_DEALS: Deal[] = [
  { id: 'D-1023', amount: 240000, status: 'Negotiation', date: '2023-11-15', ownerInitials: 'JD' },
  { id: 'D-1045', amount: 85000, status: 'Discovery', date: '2023-12-01', ownerInitials: 'SR' },
  { id: 'D-1056', amount: 125000, status: 'Closing', date: '2023-11-20', ownerInitials: 'AM' },
];

const AI_REC: Recommendation = {
  nextProduct: "Predictive Analytics Suite",
  crossSell: ["Workflow Automation", "API Advanced Tier"],
  purchaseProbability: 88,
  expectedRevenue: 155000,
  referenceCustomers: ["Salesforce", "Atlassian", "HubSpot"]
};

const App: React.FC = () => {
  const [ongoingDeals, setOngoingDeals] = useState<Deal[]>(INITIAL_ONGOING_DEALS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const [dbStatus, setDbStatus] = useState<{ mongodb: string; sqlite: string } | null>(null);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  
  // KPI and Analytics State
  const [kpiData, setKpiData] = useState<any>(null);
  const [kpiLoading, setKpiLoading] = useState(false);
  const [analyticsModalOpen, setAnalyticsModalOpen] = useState(false);
  const [dealFilterStatus, setDealFilterStatus] = useState('');
  
  // Toast State
  const [toast, setToast] = useState<{show: boolean; message: string; type: 'success' | 'error' | 'info'}>({
    show: false,
    message: '',
    type: 'success'
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message, type });
  };

  React.useEffect(() => {
    // Check backend health
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') {
          setBackendStatus('connected');
          setDbStatus(data.database);
        }
      })
      .catch(err => {
        console.error('Failed to connect to backend:', err);
        setBackendStatus('disconnected');
        setDbStatus(null);
      });

    // Restore Session
    fetch('/api/users/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
        }
      })
      .catch(err => console.error('No session found'));

    // Fetch existing deals
    fetch('/api/deals')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Map backend snake_case to frontend camelCase if needed, 
          // or just use backend data if we update components
          const mappedDeals = data.map((d: any) => ({
            id: d.id.toString(),
            amount: d.amount,
            status: d.status,
            date: d.date,
            ownerInitials: d.owner_initials
          }));
          setOngoingDeals(mappedDeals);
        }
      })
      .catch(err => console.error('Failed to fetch deals:', err));

    // Fetch KPI data
    fetch('/api/analytics/kpi')
      .then(res => res.json())
      .then(data => {
        setKpiData(data);
      })
      .catch(err => console.error('Failed to fetch KPI data:', err));
  }, []);

  const handleAddNewDeal = (newDeal: any) => {
    setOngoingDeals([newDeal as Deal, ...ongoingDeals]);
  };

  const handleTotalRevenueClick = () => {
    setDealFilterStatus('Closed Won');
    setCurrentView('deals');
    showToast('Navigating to closed deals...', 'info');
  };

  const handlePipelineRevenueClick = () => {
    setDealFilterStatus('In Progress');
    setCurrentView('deals');
    showToast('Showing pipeline deals...', 'info');
  };

  const handleAverageDealSizeClick = () => {
    setAnalyticsModalOpen(true);
    showToast('Loading deal analytics...', 'info');
  };

  const handleContractDurationClick = () => {
    setCurrentView('accounts');
    showToast('Navigating to contracts...', 'info');
  };

  const totalPipeline = ongoingDeals.reduce((sum, d) => sum + d.amount, 0);

  if (!user) {
    // Check if we're on reset password page
    const params = new URLSearchParams(window.location.search);
    const resetToken = params.get('token');

    if (resetToken) {
      return (
        <ResetPasswordPage 
          token={resetToken}
          onSuccess={() => {
            // Clear token from URL and redirect to login
            window.history.replaceState({}, document.title, window.location.pathname);
            window.location.reload();
          }}
        />
      );
    }

    return isSignUpMode ? (
      <ModernCRMSignup 
        onSignUp={setUser} 
        onBackToLogin={() => setIsSignUpMode(false)}
      />
    ) : (
      <ModernCRMLogin 
        onLogin={setUser} 
        onSignUp={() => setIsSignUpMode(true)}
      />
    );
  }

  // Calculate user initials
  const userInitials = user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);

  return (
    <div className="min-h-screen pl-20 bg-slate-50 text-slate-900 pb-12">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <NewDealModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={(d) => handleAddNewDeal({
          id: d.id.toString(),
          amount: d.amount,
          status: d.status,
          date: d.date,
          ownerInitials: d.owner_initials
        })}
        user={user}
      />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 py-4">
        <div>
          <h1 className="text-2xl font-bold text-indigo-600">🚀 NovaCRM Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">Customer Relationship Management System</p>
        </div>

        <div className="flex items-center space-x-6">
          <button
            onClick={() => setCurrentView('zero-prize-form')}
            className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-bold hover:bg-green-100 transition-all border border-green-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>New Application</span>
          </button>
          <button
            onClick={() => setIsContactModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold hover:bg-indigo-100 transition-all border border-indigo-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span>Simulate Contact Form</span>
          </button>
<div className="relative">
            <input
              type="text"
              placeholder="Search data, accounts, deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-3.5 top-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>


          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">{userInitials}</div>
            <span className="text-sm font-medium">{user.name}</span>
            {user.role && (
              <span className={`crm-role-badge crm-role-badge-${user.role}`}>
                {user.role}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-8 pt-8">
{currentView === 'accounts' ? (
          <CompaniesTable searchQuery={searchQuery} />
        ) : currentView === 'leads' ? (
          <LeadsTable searchQuery={searchQuery} />
        ) : currentView === 'deals' ? (
          <DealsTable searchQuery={searchQuery} filterStatus={dealFilterStatus} />
        ) : currentView === 'applications' ? (
          <ApplicationsTable searchQuery={searchQuery} />
        ) : currentView === 'zero-prize-form' ? (
          <ZeroPrizeApplicationForm />
        ) : (
          <>
            {/* Account Info Bar */}
            <div className="flex flex-wrap items-end justify-between mb-8 gap-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold tracking-tight">Campbell</h1>
                  <div className="flex space-x-2">
                    {['Champion', 'Large Enterprise', 'Moderately Engaged', 'Happy Customer', 'Cross-Sell Opportunity'].map(tag => (
                      <span key={tag} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[11px] font-semibold text-slate-600 shadow-sm whitespace-nowrap">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-slate-500">Global Supply Chain Logistics • Headquartered in Chicago, IL</p>
              </div>
              <div className="flex space-x-3">
                <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm">Edit Account</button>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                >
                  New Deal
                </button>
              </div>
            </div>

            {/* Top Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <MetricCard
                label="Total Revenue Generated"
                value={kpiData?.totalRevenue?.formatted || INITIAL_METRICS.totalRevenue}
                subValue={kpiData?.totalRevenue?.count ? `${kpiData.totalRevenue.count} Closed Deals` : INITIAL_METRICS.closedDealsCount}
                trend={kpiData?.totalRevenue?.change >= 0 ? 'up' : 'down'}
                trendValue={kpiData?.totalRevenue?.change ? `${Math.abs(kpiData.totalRevenue.change).toFixed(1)}%` : '12.4%'}
                onClick={handleTotalRevenueClick}
                isClickable={true}
                isLoading={!kpiData}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
              />
              <MetricCard
                label="Revenue in Pipeline"
                value={kpiData?.pipelineRevenue?.formatted || `$${(totalPipeline / 1000).toFixed(1)}K`}
                subValue={kpiData?.pipelineRevenue?.count ? `${kpiData.pipelineRevenue.count} Active Deals` : `${ongoingDeals.length} Active Deals`}
                trend={kpiData?.pipelineRevenue?.change >= 0 ? 'up' : 'down'}
                trendValue={kpiData?.pipelineRevenue?.change ? `${Math.abs(kpiData.pipelineRevenue.change).toFixed(1)}%` : '8.2%'}
                onClick={handlePipelineRevenueClick}
                isClickable={true}
                isLoading={!kpiData}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
              />
              <MetricCard
                label="Average Deal Size"
                value={kpiData?.averageDealSize?.formatted || "$182,400"}
                trend={kpiData?.averageDealSize?.change >= 0 ? 'up' : 'down'}
                trendValue={kpiData?.averageDealSize?.change ? `${Math.abs(kpiData.averageDealSize.change).toFixed(1)}%` : '2.1%'}
                onClick={handleAverageDealSizeClick}
                isClickable={true}
                isLoading={!kpiData}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>}
              />
              <MetricCard
                label="Contract Duration"
                value="2.4 Years"
                subValue="Renews in 184 days"
                onClick={handleContractDurationClick}
                isClickable={true}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content Column */}
              <div className="lg:col-span-2 space-y-8">

                {/* Health Scores Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-xl font-bold">Account Health Score</h2>
                      <p className="text-sm text-slate-500">Real-time health pulse based on usage and sentiment</p>
                    </div>
                    <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View Full Audit</button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {INITIAL_HEALTH_SCORES.map(score => (
                      <CircularProgress
                        key={score.label}
                        value={score.value}
                        label={score.label}
                        color={score.color}
                        size={110}
                      />
                    ))}
                  </div>
                </div>

                {/* Transitions and Segments */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Transitions */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="text-lg font-bold mb-4">Major Transitions</h3>
                    <div className="space-y-6">
                      {INITIAL_TRANSITIONS.map((t, i) => (
                        <div key={i} className="flex flex-col">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-sm font-medium px-2.5 py-1 bg-slate-50 rounded border border-slate-200">{t.from}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            <span className="text-sm font-bold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">{t.to}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 uppercase tracking-tighter font-semibold ml-1">{t.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Segments */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="text-lg font-bold mb-4">Customer Segments</h3>
                    <div className="space-y-3">
                      {[
                        { label: 'Cross-sell opportunities', count: 4, color: 'indigo' },
                        { label: 'About to churn', count: 0, color: 'rose' },
                        { label: 'Top engaged accounts', count: 12, color: 'emerald' },
                        { label: 'Beta Testing Group', count: 1, color: 'amber' },
                      ].map((seg, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-sm font-medium text-slate-700">{seg.label}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold bg-${seg.color}-100 text-${seg.color}-700 border border-${seg.color}-200`}>
                            {seg.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Latest Closed Deals */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold">Latest Closed Deals</h3>
                    <button className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">SEE ALL DEALS</button>
                  </div>
                  <div className="overflow-hidden">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                          <th className="pb-3 px-2">Deal Name</th>
                          <th className="pb-3">Deal ID</th>
                          <th className="pb-3 text-right">Amount</th>
                          <th className="pb-3 text-center">Date</th>
                          <th className="pb-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm border-t border-slate-100">
                        {INITIAL_CLOSED_DEALS.map((deal, i) => (
                          <tr key={i} className="hover:bg-slate-50 group transition-colors">
                            <td className="py-4 px-2 font-bold text-slate-800">{deal.name}</td>
                            <td className="py-4 text-slate-500 font-mono text-xs">{deal.id}</td>
                            <td className="py-4 text-right font-semibold">${deal.amount.toLocaleString()}</td>
                            <td className="py-4 text-center text-slate-500">{deal.date}</td>
                            <td className="py-4 text-right">
                              <span className="inline-flex items-center px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-md border border-emerald-100">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                WON
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* AI-driven Recommendations */}
                <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl shadow-lg border border-indigo-500/20 p-8 text-white">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">AI Insights & Top Recommendations</h3>
                      <p className="text-indigo-100 text-sm">Opportunities detected by CRM Engine</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="p-5 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
                        <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-2">Primary Opportunity</p>
                        <h4 className="text-lg font-bold mb-1">{AI_REC.nextProduct}</h4>
                        <p className="text-sm text-indigo-50/80 mb-4">Based on current infrastructure gap and usage surges.</p>
                        <div className="flex items-center justify-between">
                          <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center">
                            <span className="mr-1">★</span> {AI_REC.purchaseProbability}% Probability
                          </div>
                          <span className="text-lg font-bold text-white">${AI_REC.expectedRevenue.toLocaleString()}</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-3">Recommended Cross-sells</p>
                        <div className="flex flex-wrap gap-2">
                          {AI_REC.crossSell.map(item => (
                            <span key={item} className="px-3 py-1.5 bg-white/10 rounded-lg text-sm font-medium border border-white/5 hover:bg-white/20 cursor-pointer transition-colors">
                              + {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                        <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-3">Reference Customers</p>
                        <div className="flex flex-col space-y-3">
                          {AI_REC.referenceCustomers.map(cust => (
                            <div key={cust} className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-indigo-900/40 flex items-center justify-center text-[10px] font-bold">LOGO</div>
                              <span className="text-sm font-medium">{cust}</span>
                              <span className="text-[10px] text-indigo-300 italic">Similar Industry</span>
                            </div>
                          ))}
                        </div>
                        <button className="w-full mt-5 py-2.5 bg-white text-indigo-700 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-colors">Generate Proposal Deck</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Sidebar - Ongoing Deals */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
                  <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="text-lg font-bold">Ongoing Deals</h3>
                    <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-1 rounded">{ongoingDeals.length} Active</span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 max-h-[500px]">
                    <div className="relative space-y-8 before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                      {ongoingDeals.map((deal, idx) => (
                        <div key={idx} className="relative pl-10 animate-in slide-in-from-right duration-300" style={{ animationDelay: `${idx * 100}ms` }}>
                          <div className="absolute left-0 top-1 w-9 h-9 bg-white border-2 border-slate-100 rounded-full flex items-center justify-center z-[1] shadow-sm">
                            <span className="text-[10px] font-bold text-slate-600">{deal.ownerInitials}</span>
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-mono text-slate-400">{deal.id}</span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${deal.status === 'Negotiation' ? 'bg-amber-50 text-amber-700' :
                                deal.status === 'Discovery' ? 'bg-sky-50 text-sky-700' : 'bg-indigo-50 text-indigo-700'
                                }`}>
                                {deal.status.toUpperCase()}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-800 mb-1">${deal.amount.toLocaleString()}</h4>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-500">Exp. Close: {deal.date}</span>
                            </div>
                            <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 ${deal.status === 'Negotiation' ? 'w-3/4 bg-amber-500' :
                                  deal.status === 'Discovery' ? 'w-1/4 bg-sky-500' : 'w-5/6 bg-indigo-500'
                                  }`}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 bg-slate-50/50 mt-auto rounded-b-2xl border-t border-slate-50">
                    <button className="w-full py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                      View Full Pipeline
                    </button>
                  </div>
                </div>

                {/* Account Contacts Widget */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-bold mb-4">Key Contacts</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Sarah Campbell', role: 'CEO & Founder', type: 'Economic Buyer' },
                      { name: 'Marcus Wong', role: 'VP Operations', type: 'Champion' },
                      { name: 'Elena Rodriguez', role: 'IT Director', type: 'Technical Buyer' }
                    ].map((contact, i) => (
                      <div key={i} className="flex items-center space-x-3 group">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors font-bold text-xs uppercase">
                          {contact.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{contact.name}</p>
                          <p className="text-xs text-slate-500">{contact.role}</p>
                        </div>
                        <div className="ml-auto">
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{contact.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-6 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    + ADD CONTACT
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Contact Form Modal Overlay */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <ContactForm
              onCancel={() => setIsContactModalOpen(false)}
              onSuccess={() => setIsContactModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Deal Analytics Modal */}
      <DealAnalyticsModal
        isOpen={analyticsModalOpen}
        onClose={() => setAnalyticsModalOpen(false)}
      />

      {/* Toast Notifications */}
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

export default App;
