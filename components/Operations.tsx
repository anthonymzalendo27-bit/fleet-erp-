import React, { useState } from 'react';
import { Vehicle } from '../types';
import { suggestMaintenanceAction, parseReceiptText } from '../services/geminiService';
import { Wrench, AlertTriangle, CheckCircle, Truck, Fuel, Receipt, Sparkles, Plus } from 'lucide-react';

interface OperationsProps {
  vehicles: Vehicle[];
}

const Operations: React.FC<OperationsProps> = ({ vehicles }) => {
  const [activeTab, setActiveTab] = useState<'FLEET' | 'EXPENSES'>('FLEET');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [loading, setLoading] = useState(false);

  // Expense Scanner State
  const [receiptText, setReceiptText] = useState('');
  const [scannedExpense, setScannedExpense] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleMaintenanceCheck = async (v: Vehicle) => {
    setLoading(true);
    setAiSuggestion('');
    
    // Mock logs
    const logs = [
      `Date: 2023-10-01, Issue: Oil pressure low warning.`,
      `Date: 2023-10-15, Issue: Brake pads replaced.`,
      `Date: 2023-11-02, Issue: Driver reported strange noise from rear axle.`
    ];

    const result = await suggestMaintenanceAction(v.plate, logs);
    setAiSuggestion(result);
    setLoading(false);
  };

  const handleScanReceipt = async () => {
    if (!receiptText) return;
    setIsScanning(true);
    const result = await parseReceiptText(receiptText);
    setScannedExpense(result);
    setIsScanning(false);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Operations Center</h2>
        <div className="bg-slate-100 p-1 rounded-lg flex">
            <button 
                onClick={() => setActiveTab('FLEET')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'FLEET' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
            >
                Fleet & Maintenance
            </button>
            <button 
                onClick={() => setActiveTab('EXPENSES')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'EXPENSES' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
            >
                Trip Expenses
            </button>
        </div>
      </div>
      
      {activeTab === 'FLEET' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Vehicle List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
                <h3 className="font-semibold text-slate-700">Fleet Status</h3>
            </div>
            <div className="divide-y divide-slate-100">
                {vehicles.map(v => (
                <div key={v.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                    <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${v.status === 'Available' ? 'bg-emerald-100 text-emerald-600' : v.status === 'Maintenance' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                        <Truck size={20} />
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">{v.plate}</p>
                        <p className="text-sm text-slate-500">{v.type}</p>
                    </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                                <Fuel size={12} />
                                <span>{v.fuelLevel}%</span>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                v.status === 'Available' ? 'bg-emerald-100 text-emerald-700' : 
                                v.status === 'Maintenance' ? 'bg-red-100 text-red-700' : 
                                'bg-blue-100 text-blue-700'
                            }`}>
                                {v.status}
                            </span>
                        </div>
                        <button 
                            onClick={() => { setSelectedVehicle(v); handleMaintenanceCheck(v); }}
                            className="text-slate-400 hover:text-blue-600"
                        >
                            Review
                        </button>
                    </div>
                </div>
                ))}
            </div>
            </div>

            {/* Detail / AI Panel */}
            <div>
                {selectedVehicle ? (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">{selectedVehicle.plate} Maintenance</h3>
                                <p className="text-slate-500">Analysis powered by Gemini</p>
                            </div>
                            <button onClick={() => setSelectedVehicle(null)} className="text-sm text-slate-400">Close</button>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-indigo-600 animate-pulse">
                                <Wrench className="mr-2" /> Analyzing maintenance logs...
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg">
                                    <h4 className="font-bold text-indigo-800 mb-2 flex items-center gap-2">
                                        <Wrench size={16} /> AI Recommendation
                                    </h4>
                                    <p className="text-slate-700 text-sm whitespace-pre-line">{aiSuggestion}</p>
                                </div>

                                <h4 className="font-semibold text-slate-700 mt-6 mb-2">Recent Logs</h4>
                                <ul className="space-y-3">
                                    <li className="text-sm text-slate-600 bg-slate-50 p-3 rounded">
                                        <span className="font-mono text-xs text-slate-400 block mb-1">2023-11-02</span>
                                        Driver reported strange noise from rear axle.
                                    </li>
                                    <li className="text-sm text-slate-600 bg-slate-50 p-3 rounded">
                                        <span className="font-mono text-xs text-slate-400 block mb-1">2023-10-15</span>
                                        Brake pads replaced.
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl p-8">
                        <Truck size={48} className="mb-4 opacity-50" />
                        <p>Select a vehicle to view maintenance insights.</p>
                    </div>
                )}
            </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Sparkles size={18} className="text-blue-500" />
                        AI Receipt Scanner
                    </h3>
                    <p className="text-sm text-slate-500 mb-4">Paste unstructured text from drivers (SMS/WhatsApp) to extract expense details.</p>
                    
                    <textarea 
                        className="w-full border border-slate-300 rounded-lg p-3 text-sm h-32 focus:ring-2 focus:ring-blue-500 outline-none mb-4"
                        placeholder="e.g. 'Filled up diesel at Shell Chicago for $450 yesterday'"
                        value={receiptText}
                        onChange={(e) => setReceiptText(e.target.value)}
                    ></textarea>

                    <button 
                        onClick={handleScanReceipt}
                        disabled={isScanning || !receiptText}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex justify-center gap-2"
                    >
                        {isScanning ? 'Scanning...' : 'Extract Data'}
                    </button>

                    {scannedExpense && (
                        <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-fade-in">
                            <p className="text-xs text-emerald-600 uppercase font-bold mb-1">Extracted Data</p>
                            <p className="text-emerald-900 font-medium">{scannedExpense}</p>
                            <button className="mt-3 w-full bg-emerald-600 text-white py-1.5 rounded text-sm hover:bg-emerald-700">
                                Confirm & Add
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800">Recent Trip Expenses</h3>
                        <button className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                            <Plus size={16} /> Add Manually
                        </button>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium">Details</th>
                                <th className="p-4 font-medium text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {[
                                { date: '2023-10-24', type: 'Fuel', desc: 'Shell Station #492', amount: 450 },
                                { date: '2023-10-23', type: 'Toll', desc: 'I-90 Toll Booth', amount: 45 },
                                { date: '2023-10-22', type: 'Allowance', desc: 'Driver Daily Meal', amount: 50 },
                            ].map((row, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                    <td className="p-4 text-slate-600">{row.date}</td>
                                    <td className="p-4">
                                        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-semibold">{row.type}</span>
                                    </td>
                                    <td className="p-4 text-slate-800">{row.desc}</td>
                                    <td className="p-4 text-slate-800 font-mono font-bold text-right">${row.amount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Operations;