
import React, { useState } from 'react';
import { Vehicle } from '../types';
import { Truck, Search, Filter, Plus, Zap, AlertTriangle, MapPin, Fuel, User } from 'lucide-react';
import { analyzeFleetHealth } from '../services/geminiService';

interface FleetManagementProps {
  vehicles: Vehicle[];
}

const FleetManagement: React.FC<FleetManagementProps> = ({ vehicles }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const filteredVehicles = vehicles.filter(v => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = v.plate.toLowerCase().includes(searchLower) || 
                          v.type.toLowerCase().includes(searchLower) ||
                          (v.driverName && v.driverName.toLowerCase().includes(searchLower));
    
    const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(v.status);
    return matchesSearch && matchesStatus;
  });

  const toggleStatus = (status: string) => {
    if (status === 'All') {
      setSelectedStatuses([]);
      return;
    }
    
    setSelectedStatuses(prev => {
      if (prev.includes(status)) {
        return prev.filter(s => s !== status);
      } else {
        return [...prev, status];
      }
    });
  };

  const handleAIAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeFleetHealth(vehicles);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
        case 'Available': return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Available</span>;
        case 'On Trip': return <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span> On Trip</span>;
        case 'Maintenance': return <span className="bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Maintenance</span>;
        default: return <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">{status}</span>;
    }
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto h-full flex flex-col">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
           <h2 className="text-3xl font-bold text-slate-800">Fleet Management</h2>
           <p className="text-slate-500 mt-1">Monitor vehicle health, assignments, and availability.</p>
        </div>
        <div className="flex gap-4">
             <button 
                onClick={handleAIAnalyze}
                disabled={isAnalyzing}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all"
             >
                <Zap size={18} className={isAnalyzing ? 'animate-spin' : ''} />
                {isAnalyzing ? 'Analyzing Fleet...' : 'Gemini Fleet Audit'}
             </button>
             <button className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm">
                <Plus size={18} /> Add Vehicle
             </button>
        </div>
      </div>

      {/* AI Analysis Result */}
      {aiAnalysis && (
        <div className="mb-8 bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 p-6 rounded-2xl shadow-sm animate-fade-in-down">
             <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-100 p-2 rounded-lg">
                    <Zap className="text-indigo-600" size={20} />
                </div>
                <h3 className="text-lg font-bold text-indigo-900">Gemini Optimization Report</h3>
             </div>
             <div className="prose prose-sm prose-indigo max-w-none text-slate-700">
                <div className="whitespace-pre-line">{aiAnalysis}</div>
             </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            {['All', 'Available', 'On Trip', 'Maintenance'].map((status) => {
                const isActive = status === 'All' 
                    ? selectedStatuses.length === 0 
                    : selectedStatuses.includes(status);
                
                return (
                    <button
                        key={status}
                        onClick={() => toggleStatus(status)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                            isActive 
                            ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                            : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                        }`}
                    >
                        {status}
                    </button>
                );
            })}
        </div>
        <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text" 
                placeholder="Search by plate, type, or driver..." 
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>

      {/* Data Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-semibold">
                    <tr>
                        <th className="px-6 py-4">Vehicle Details</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Driver & Location</th>
                        <th className="px-6 py-4">Metrics</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredVehicles.map((vehicle) => (
                        <tr key={vehicle.id} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                        <Truck size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">{vehicle.plate}</p>
                                        <p className="text-xs text-slate-500">{vehicle.type}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                {getStatusBadge(vehicle.status)}
                                <p className="text-xs text-slate-400 mt-1">Updated 2h ago</p>
                            </td>
                            <td className="px-6 py-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-slate-700">
                                        <User size={14} className="text-slate-400" />
                                        <span>{vehicle.driverName || 'Unassigned'}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                                        <MapPin size={12} />
                                        <span>{vehicle.location || 'Depot'}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-4">
                                    <div className="text-center">
                                        <div className="flex items-center gap-1 text-slate-600 font-medium">
                                            <Fuel size={14} className="text-blue-500" />
                                            {vehicle.fuelLevel}%
                                        </div>
                                        <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                                            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${vehicle.fuelLevel}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="h-8 w-px bg-slate-200"></div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase">Health</p>
                                        <p className={`font-bold ${vehicle.healthScore > 80 ? 'text-emerald-600' : 'text-amber-600'}`}>{vehicle.healthScore}%</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-200 px-3 py-1 rounded hover:bg-blue-50 transition-colors">
                                    Manage
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
         {filteredVehicles.length === 0 && (
             <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-10">
                 <Truck size={48} className="mb-4 opacity-20" />
                 <p>No vehicles found matching your filters.</p>
             </div>
         )}
      </div>
    </div>
  );
};

export default FleetManagement;
