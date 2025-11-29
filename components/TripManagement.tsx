import React, { useState } from 'react';
import { Trip, TripStatus } from '../types';
import { CheckCircle, XCircle, AlertCircle, Truck, MapPin, Sparkles, DollarSign } from 'lucide-react';
import { analyzeTripRisk, estimateTripExpenses } from '../services/geminiService';

interface TripManagementProps {
  trips: Trip[];
  onUpdateTrip: (trip: Trip) => void;
  onCreateTrip: (trip: Trip) => void;
  viewMode: 'ALL' | 'SALES' | 'FINANCE' | 'CEO' | 'OPS';
}

const TripManagement: React.FC<TripManagementProps> = ({ trips, onUpdateTrip, onCreateTrip, viewMode }) => {
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEstimating, setIsEstimating] = useState(false);

  // Filter trips based on passed viewMode
  const getFilteredTrips = () => {
    switch (viewMode) {
      case 'SALES': return trips.filter(t => t.status === TripStatus.DRAFT);
      case 'FINANCE': return trips.filter(t => [TripStatus.PENDING_FINANCE, TripStatus.APPROVED, TripStatus.DELIVERED, TripStatus.COMPLETED].includes(t.status));
      case 'CEO': return trips.filter(t => t.status === TripStatus.FINANCE_CLEARED);
      case 'OPS': return trips.filter(t => [TripStatus.FUNDS_RELEASED, TripStatus.ON_TRIP].includes(t.status));
      default: return trips;
    }
  };

  const getPageTitle = () => {
    switch (viewMode) {
        case 'SALES': return 'Sales Requests';
        case 'FINANCE': return 'Finance Pre-Check';
        case 'CEO': return 'Executive Approval';
        case 'OPS': return 'Trip Operations';
        default: return 'All Trips';
    }
  }

  const handleAIAnalyze = async (trip: Trip) => {
    setIsAnalyzing(true);
    setAiAnalysis('');
    const context = `Customer ${trip.customerName} has been with us for 2 years. Usually pays on time but had one late payment last quarter. Good volume client.`;
    const result = await analyzeTripRisk(trip, context);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const getStatusColor = (status: TripStatus) => {
    switch (status) {
      case TripStatus.DRAFT: return 'bg-slate-100 text-slate-700';
      case TripStatus.PENDING_FINANCE: return 'bg-amber-100 text-amber-700';
      case TripStatus.FINANCE_CLEARED: return 'bg-blue-100 text-blue-700';
      case TripStatus.APPROVED: return 'bg-indigo-100 text-indigo-700';
      case TripStatus.FUNDS_RELEASED: return 'bg-purple-100 text-purple-700';
      case TripStatus.ON_TRIP: return 'bg-orange-100 text-orange-700';
      case TripStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Create Trip Form State
  const [newTripData, setNewTripData] = useState<Partial<Trip>>({
    customerName: '',
    routeFrom: '',
    routeTo: '',
    cargo: '',
    agreedRate: 0,
    estimatedExpenses: 0,
    advanceRequired: false,
    advanceAmount: 0,
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trip: Trip = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: newTripData.customerName!,
      routeFrom: newTripData.routeFrom!,
      routeTo: newTripData.routeTo!,
      cargo: newTripData.cargo!,
      agreedRate: Number(newTripData.agreedRate),
      estimatedExpenses: Number(newTripData.estimatedExpenses),
      status: TripStatus.DRAFT,
      dateCreated: new Date().toISOString().split('T')[0],
      advanceRequired: newTripData.advanceRequired!,
      advanceAmount: Number(newTripData.advanceAmount),
      advancePaid: false,
      notes: ''
    };
    onCreateTrip(trip);
    setShowCreateModal(false);
    setNewTripData({ customerName: '', routeFrom: '', routeTo: '', cargo: '', agreedRate: 0, estimatedExpenses: 0 });
  };

  const handleAutoEstimate = async () => {
    if (!newTripData.routeFrom || !newTripData.routeTo || !newTripData.cargo) {
      alert("Please fill in Route and Cargo first.");
      return;
    }
    setIsEstimating(true);
    const result = await estimateTripExpenses(newTripData.routeFrom, newTripData.routeTo, newTripData.cargo!);
    setNewTripData(prev => ({
      ...prev,
      estimatedExpenses: result.estimatedCost
    }));
    setIsEstimating(false);
  };

  const displayedTrips = getFilteredTrips();

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{getPageTitle()}</h2>
          <p className="text-slate-500 text-sm">Manage the lifecycle of shipments from order to payment.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
        >
          <Truck size={18} />
          <span>New Trip Request</span>
        </button>
      </div>

      {/* Trip List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-10">
        {displayedTrips.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center p-10 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                <Truck size={48} className="mb-4 opacity-30" />
                <p>No trips found in this category.</p>
            </div>
        ) : (
            displayedTrips.map((trip) => (
            <div 
                key={trip.id} 
                onClick={() => { setSelectedTrip(trip); setAiAnalysis(''); }}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
            >
                <div className="flex justify-between items-start mb-3">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(trip.status)}`}>
                    {trip.status}
                </span>
                <span className="text-xs text-slate-400">{trip.dateCreated}</span>
                </div>
                
                <h3 className="font-bold text-slate-800 text-lg mb-1">{trip.customerName}</h3>
                <div className="flex items-center text-slate-600 text-sm mb-4">
                <MapPin size={14} className="mr-1" />
                {trip.routeFrom} <span className="mx-2 text-slate-300">→</span> {trip.routeTo}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Revenue</p>
                    <p className="font-mono text-emerald-600 font-bold">${trip.agreedRate}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Expenses</p>
                    <p className="font-mono text-red-500 font-bold">${trip.estimatedExpenses}</p>
                </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 group-hover:text-blue-500 transition-colors">
                <span>ID: #{trip.id}</span>
                <span>View Details →</span>
                </div>
            </div>
            ))
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in-up">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="text-xl font-bold text-slate-800">Create New Trip</h3>
               <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600"><XCircle size={24} /></button>
             </div>
             <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name</label>
                 <input required className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                   value={newTripData.customerName} onChange={e => setNewTripData({...newTripData, customerName: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Route From</label>
                    <input required className="w-full border border-slate-300 rounded-lg p-2 outline-none" 
                      value={newTripData.routeFrom} onChange={e => setNewTripData({...newTripData, routeFrom: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Route To</label>
                    <input required className="w-full border border-slate-300 rounded-lg p-2 outline-none" 
                      value={newTripData.routeTo} onChange={e => setNewTripData({...newTripData, routeTo: e.target.value})} />
                  </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Cargo Details</label>
                 <input required className="w-full border border-slate-300 rounded-lg p-2 outline-none" 
                   value={newTripData.cargo} onChange={e => setNewTripData({...newTripData, cargo: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Agreed Rate ($)</label>
                    <input type="number" required className="w-full border border-slate-300 rounded-lg p-2 outline-none" 
                      value={newTripData.agreedRate} onChange={e => setNewTripData({...newTripData, agreedRate: Number(e.target.value)})} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                        <label className="block text-sm font-medium text-slate-700">Est. Expenses ($)</label>
                        <button 
                            type="button"
                            onClick={handleAutoEstimate}
                            disabled={isEstimating}
                            className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 disabled:opacity-50"
                        >
                            <Sparkles size={12} />
                            {isEstimating ? 'Estimating...' : 'Auto-Estimate'}
                        </button>
                    </div>
                    <input type="number" required className="w-full border border-slate-300 rounded-lg p-2 outline-none" 
                      value={newTripData.estimatedExpenses} onChange={e => setNewTripData({...newTripData, estimatedExpenses: Number(e.target.value)})} />
                  </div>
               </div>
               <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-lg">
                 <input type="checkbox" id="advReq" className="w-4 h-4 text-blue-600 rounded"
                   checked={newTripData.advanceRequired} onChange={e => setNewTripData({...newTripData, advanceRequired: e.target.checked})} />
                 <label htmlFor="advReq" className="text-sm font-medium text-slate-700">Advance Payment Required?</label>
               </div>
               {newTripData.advanceRequired && (
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Advance Amount ($)</label>
                   <input type="number" className="w-full border border-slate-300 rounded-lg p-2 outline-none" 
                     value={newTripData.advanceAmount} onChange={e => setNewTripData({...newTripData, advanceAmount: Number(e.target.value)})} />
                 </div>
               )}
               <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors">
                 Create Trip Request
               </button>
             </form>
           </div>
        </div>
      )}

      {/* Detail Modal / Side Panel */}
      {selectedTrip && (
        <div className="fixed inset-0 bg-black/20 z-40 flex justify-end">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl p-0 flex flex-col animate-slide-in-right overflow-y-auto">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Trip Details</h2>
                <p className="text-slate-500 text-sm">ID: {selectedTrip.id}</p>
              </div>
              <button onClick={() => setSelectedTrip(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <XCircle size={24} className="text-slate-500" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-8 flex-1">
              
              {/* AI Risk Analyst (PRO MODEL) */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 rounded-xl p-6 text-white shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center space-x-2 text-indigo-300 font-bold">
                    <Sparkles size={20} />
                    <span>Gemini Executive Briefing</span>
                    <span className="text-[10px] bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-500/50 text-indigo-200">PRO</span>
                  </div>
                  <button 
                    onClick={() => handleAIAnalyze(selectedTrip)}
                    disabled={isAnalyzing}
                    className="text-xs bg-indigo-500 hover:bg-indigo-400 text-white px-4 py-2 rounded-lg disabled:opacity-50 transition-colors font-medium"
                  >
                    {isAnalyzing ? 'Running Deep Audit...' : 'Run Financial Audit'}
                  </button>
                </div>
                {aiAnalysis ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <div className="bg-white/10 p-4 rounded-lg whitespace-pre-line leading-relaxed">
                        {aiAnalysis}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic">
                    Use Gemini Pro to analyze customer history, route risks, and financial ratios for a Go/No-Go decision.
                  </p>
                )}
              </div>

              {/* Status Timeline / Current State */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <AlertCircle size={18} className="text-blue-500" />
                  Current Status: <span className="text-blue-600">{selectedTrip.status}</span>
                </h3>
                
                <div className="space-y-4">
                  {/* SALES -> FINANCE */}
                  {selectedTrip.status === TripStatus.DRAFT && (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 mb-3">Trip is in Draft. Submit for Finance check?</p>
                      <button 
                        onClick={() => { onUpdateTrip({...selectedTrip, status: TripStatus.PENDING_FINANCE}); setSelectedTrip(null); }}
                        className="w-full bg-yellow-600 text-white py-2 rounded-lg font-medium hover:bg-yellow-700"
                      >
                        Submit to Finance
                      </button>
                    </div>
                  )}

                  {/* FINANCE -> CEO */}
                  {selectedTrip.status === TripStatus.PENDING_FINANCE && (
                    <div className="space-y-3">
                       <div className="p-3 bg-slate-50 rounded border border-slate-100 text-sm">
                          <p className="font-semibold text-slate-700">Finance Checklist:</p>
                          <ul className="list-disc list-inside text-slate-600 mt-1 space-y-1">
                            <li>Check Customer Credit (Rating: {selectedTrip.customerName === "Global Foods" ? 'A' : 'B'})</li>
                            <li>Verify Advance Requirement: {selectedTrip.advanceRequired ? `Yes ($${selectedTrip.advanceAmount})` : 'No'}</li>
                            <li>Review Expense Estimates</li>
                          </ul>
                       </div>
                       <button 
                        onClick={() => { onUpdateTrip({...selectedTrip, status: TripStatus.FINANCE_CLEARED}); setSelectedTrip(null); }}
                        className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700"
                      >
                        Clear for CEO Approval
                      </button>
                    </div>
                  )}

                  {/* CEO -> APPROVED */}
                  {selectedTrip.status === TripStatus.FINANCE_CLEARED && (
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <p className="text-sm text-purple-900 mb-3 font-semibold">Executive Decision Required</p>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => { onUpdateTrip({...selectedTrip, status: TripStatus.APPROVED}); setSelectedTrip(null); }}
                          className="flex-1 bg-purple-700 text-white py-2 rounded-lg font-medium hover:bg-purple-800"
                        >
                          Approve Trip
                        </button>
                        <button className="flex-1 bg-white border border-red-300 text-red-600 py-2 rounded-lg font-medium hover:bg-red-50">
                          Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FINANCE -> DISBURSE */}
                  {selectedTrip.status === TripStatus.APPROVED && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-900 mb-3">CEO Approved. Disburse funds to Operations?</p>
                      <button 
                        onClick={() => { onUpdateTrip({...selectedTrip, status: TripStatus.FUNDS_RELEASED}); setSelectedTrip(null); }}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 flex justify-center gap-2"
                      >
                        <DollarSign size={18} />
                        Release Funds & Create Invoice
                      </button>
                    </div>
                  )}

                   {/* OPS -> ON TRIP */}
                   {selectedTrip.status === TripStatus.FUNDS_RELEASED && (
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <p className="text-sm text-orange-900 mb-3">Funds Received. Vehicle loaded?</p>
                      <button 
                        onClick={() => { onUpdateTrip({...selectedTrip, status: TripStatus.ON_TRIP}); setSelectedTrip(null); }}
                        className="w-full bg-orange-600 text-white py-2 rounded-lg font-medium hover:bg-orange-700 flex justify-center gap-2"
                      >
                        <Truck size={18} />
                        Start Trip
                      </button>
                    </div>
                  )}

                  {/* OPS -> COMPLETED */}
                   {selectedTrip.status === TripStatus.ON_TRIP && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <p className="text-sm text-emerald-900 mb-3">Trip in progress. Mark delivered?</p>
                      <button 
                        onClick={() => { onUpdateTrip({...selectedTrip, status: TripStatus.COMPLETED}); setSelectedTrip(null); }}
                        className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 flex justify-center gap-2"
                      >
                        <CheckCircle size={18} />
                        Trip Completed & POD Uploaded
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Trip Data Grid */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                 <div>
                   <p className="text-slate-500 font-medium">Customer</p>
                   <p className="text-slate-800 font-semibold">{selectedTrip.customerName}</p>
                 </div>
                 <div>
                   <p className="text-slate-500 font-medium">Cargo</p>
                   <p className="text-slate-800 font-semibold">{selectedTrip.cargo}</p>
                 </div>
                 <div>
                   <p className="text-slate-500 font-medium">Route</p>
                   <p className="text-slate-800">{selectedTrip.routeFrom} → {selectedTrip.routeTo}</p>
                 </div>
                 <div>
                   <p className="text-slate-500 font-medium">Date Created</p>
                   <p className="text-slate-800">{selectedTrip.dateCreated}</p>
                 </div>
                 <div className="col-span-2 border-t border-slate-100 pt-4 mt-2">
                   <p className="text-slate-500 font-medium mb-2">Financials</p>
                   <div className="flex justify-between items-center bg-slate-50 p-3 rounded">
                     <span>Agreed Rate</span>
                     <span className="font-bold text-slate-800">${selectedTrip.agreedRate}</span>
                   </div>
                   <div className="flex justify-between items-center p-3">
                     <span>Estimated Exp.</span>
                     <span className="font-bold text-red-500">-${selectedTrip.estimatedExpenses}</span>
                   </div>
                   <div className="flex justify-between items-center bg-emerald-50 p-3 rounded border border-emerald-100">
                     <span className="text-emerald-800 font-bold">Projected Profit</span>
                     <span className="font-bold text-emerald-700">${selectedTrip.agreedRate - selectedTrip.estimatedExpenses}</span>
                   </div>
                 </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripManagement;