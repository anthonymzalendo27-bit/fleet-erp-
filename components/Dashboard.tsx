
import React, { useEffect, useState } from 'react';
import { Trip, TripStatus, Vehicle } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Truck, AlertTriangle, DollarSign, Sparkles, Activity, Wrench, Clock, CheckCircle } from 'lucide-react';
import { generateFleetInsights } from '../services/geminiService';

interface DashboardProps {
  trips: Trip[];
  vehicles: Vehicle[];
}

const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];
const DOWNTIME_COLORS = ['#10b981', '#3b82f6', '#f59e0b'];

const Dashboard: React.FC<DashboardProps> = ({ trips, vehicles }) => {
  const [insight, setInsight] = useState("AI Analyzing fleet performance...");
  
  const activeTrips = trips.filter(t => t.status === TripStatus.ON_TRIP).length;
  const maintenanceVehicles = vehicles.filter(v => v.status === 'Maintenance').length;
  const availableVehicles = vehicles.filter(v => v.status === 'Available').length;
  
  const totalRevenue = trips.reduce((acc, t) => acc + t.agreedRate, 0);
  const totalExpenses = trips.reduce((acc, t) => acc + t.estimatedExpenses, 0);

  // Mock data for analytics matching the photo vibe
  const expenseData = [
    { name: 'Fuel', value: 42 },
    { name: 'Maintenance', value: 25 },
    { name: 'Allowances', value: 15 },
    { name: 'Tyres', value: 10 },
    { name: 'Insurance', value: 8 },
  ];

  const downtimeData = [
    { name: 'Available', value: availableVehicles },
    { name: 'In Service', value: activeTrips },
    { name: 'Maintenance', value: maintenanceVehicles },
  ];

  const cashflowData = [
    { name: 'Jan', income: 4000, expense: 2400 },
    { name: 'Feb', income: 3000, expense: 1398 },
    { name: 'Mar', income: 2000, expense: 9800 },
    { name: 'Apr', income: 2780, expense: 3908 },
    { name: 'May', income: 1890, expense: 4800 },
    { name: 'Jun', income: 2390, expense: 3800 },
    { name: 'Jul', income: 3490, expense: 4300 },
  ];

  useEffect(() => {
    const fetchInsight = async () => {
      const stats = `Fleet: ${vehicles.length} total, ${activeTrips} active. Revenue YTD: $${totalRevenue}. Maintenance cost rising.`;
      const result = await generateFleetInsights(stats);
      setInsight(result);
    };
    fetchInsight();
  }, [activeTrips, totalRevenue, maintenanceVehicles]);

  return (
    <div className="p-8 space-y-8 animate-fade-in max-w-[1600px] mx-auto">
      {/* Top Header Section */}
      <div className="flex justify-between items-end mb-2">
         <div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Fleet Analytics</h2>
            <p className="text-slate-500 mt-1">Real-time operational intelligence</p>
         </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="relative z-10">
            <p className="text-slate-500 font-medium mb-1">Active Fleet</p>
            <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-bold text-slate-900">{vehicles.length}</h3>
                <span className="text-sm text-slate-400">vehicles</span>
            </div>
            <p className="text-emerald-600 text-sm font-medium mt-2 flex items-center gap-1">
                <TrendingUp size={14} /> 2.5% vs last month
            </p>
          </div>
          <div className="absolute right-[-20px] top-[-20px] opacity-5 group-hover:opacity-10 transition-opacity">
              <Truck size={120} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="relative z-10">
            <p className="text-slate-500 font-medium mb-1">Drivers Assigned</p>
            <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-bold text-slate-900">14</h3>
                <span className="text-sm text-slate-400">active</span>
            </div>
            <p className="text-emerald-600 text-sm font-medium mt-2 flex items-center gap-1">
                <CheckCircle size={14} /> 100% attendance
            </p>
          </div>
          <div className="absolute right-[-20px] top-[-20px] opacity-5 group-hover:opacity-10 transition-opacity">
              <Activity size={120} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
           <div className="relative z-10">
            <p className="text-slate-500 font-medium mb-1">Revenue (YTD)</p>
            <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-bold text-slate-900">${(totalRevenue / 1000).toFixed(1)}K</h3>
                <span className="text-sm text-slate-400">USD</span>
            </div>
            <p className="text-emerald-600 text-sm font-medium mt-2 flex items-center gap-1">
                <TrendingUp size={14} /> 6.8% increase
            </p>
          </div>
          <div className="absolute right-[-20px] top-[-20px] opacity-5 group-hover:opacity-10 transition-opacity">
              <DollarSign size={120} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
           <div className="relative z-10">
            <p className="text-slate-500 font-medium mb-1">Maintenance Cost</p>
            <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-bold text-slate-900">${(totalExpenses * 0.3).toFixed(0)}</h3>
                <span className="text-sm text-slate-400">this month</span>
            </div>
            <p className="text-red-500 text-sm font-medium mt-2 flex items-center gap-1">
                <TrendingUp size={14} /> 3.1% over budget
            </p>
          </div>
           <div className="absolute right-[-20px] top-[-20px] opacity-5 group-hover:opacity-10 transition-opacity">
              <Wrench size={120} />
          </div>
        </div>
      </div>

      {/* Smart Insight Banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-4 flex items-center gap-4 shadow-sm">
        <div className="bg-white p-2 rounded-full shadow-sm">
            <Sparkles className="text-indigo-600" size={20} />
        </div>
        <div className="flex-1">
            <span className="text-indigo-900 font-bold mr-2">Smart Insight:</span>
            <span className="text-indigo-700">{insight}</span>
        </div>
        <button className="text-xs font-semibold text-indigo-600 bg-white px-3 py-1.5 rounded-lg hover:bg-indigo-50 border border-indigo-200 transition-colors">
            View Analysis
        </button>
      </div>

      {/* Middle Section: 3 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Financial & Cost Analytics (Donut) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Financial & Cost Analytics</h3>
          <div className="flex-1 flex items-center justify-center relative min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-slate-800">42%</span>
                <span className="text-xs text-slate-400 uppercase tracking-wider">Fuel</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {expenseData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length]}}></div>
                    <span className="text-slate-600 flex-1">{item.name}</span>
                </div>
            ))}
          </div>
        </div>

        {/* Fleet Operations Snaps (List/Table) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-bold text-slate-800">Fleet Operations Snaps</h3>
                 <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">Last 24h</span>
            </div>
            
            <div className="flex-1 overflow-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-50">
                        <tr>
                            <th className="px-3 py-2 rounded-l-md">Truck</th>
                            <th className="px-3 py-2">Route</th>
                            <th className="px-3 py-2 rounded-r-md text-right">Progress</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {trips.slice(0, 5).map(trip => (
                            <tr key={trip.id} className="group hover:bg-slate-50 transition-colors">
                                <td className="px-3 py-3 font-medium text-slate-700">TRK-{trip.vehicleId || 'PEND'}</td>
                                <td className="px-3 py-3 text-slate-500 truncate max-w-[100px]">{trip.routeFrom} - {trip.routeTo}</td>
                                <td className="px-3 py-3 text-right font-mono text-blue-600">
                                    {trip.status === TripStatus.ON_TRIP ? 'In Transit' : 'Scheduled'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-4 bg-amber-50 p-3 rounded-lg text-xs text-amber-800 border border-amber-100">
                Route Dar-Tarime fuel cost 5% above average. Review driver efficiency.
            </div>
        </div>

        {/* Downtime Monitor (Pie) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Downtime Monitor</h3>
            <div className="flex-1 flex flex-col items-center justify-center">
                 <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                        <Pie
                        data={downtimeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        startAngle={180}
                        endAngle={0}
                        dataKey="value"
                        >
                        {downtimeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={DOWNTIME_COLORS[index]} />
                        ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                 </ResponsiveContainer>
                 <div className="grid grid-cols-1 gap-3 w-full mt-[-20px]">
                    <div className="flex justify-between items-center p-2 rounded bg-emerald-50 text-emerald-900 text-sm font-medium">
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Available</div>
                        <span>{availableVehicles}</span>
                    </div>
                     <div className="flex justify-between items-center p-2 rounded bg-blue-50 text-blue-900 text-sm font-medium">
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> In Service</div>
                        <span>{activeTrips}</span>
                    </div>
                     <div className="flex justify-between items-center p-2 rounded bg-amber-50 text-amber-900 text-sm font-medium">
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Maintenance</div>
                        <span>{maintenanceVehicles}</span>
                    </div>
                 </div>
            </div>
        </div>
      </div>

      {/* Bottom Section: Cashflow & Maintenance Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Integrated Accounting Insights</h3>
            </div>
            <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={cashflowData}>
                    <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                    <Area type="monotone" dataKey="income" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="text-lg font-bold text-slate-800 mb-4">Maintenance Intelligence</h3>
             <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">Supplier Spend</span>
                    <span className="font-mono font-bold text-slate-700">$13.2K</span>
                </div>
                <div className="space-y-3">
                    <div className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                        <div className="bg-red-100 p-2 rounded text-red-600"><Wrench size={16} /></div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800">Fuel Pump Issue</p>
                            <p className="text-xs text-slate-500">Volvo FH16 • Critical</p>
                        </div>
                        <span className="text-xs font-bold text-slate-600">$1.2k</span>
                    </div>
                     <div className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                        <div className="bg-blue-100 p-2 rounded text-blue-600"><Wrench size={16} /></div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800">Regular Service</p>
                            <p className="text-xs text-slate-500">Scania R500 • Scheduled</p>
                        </div>
                        <span className="text-xs font-bold text-slate-600">$450</span>
                    </div>
                     <div className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                        <div className="bg-amber-100 p-2 rounded text-amber-600"><AlertTriangle size={16} /></div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800">Tyre Check</p>
                            <p className="text-xs text-slate-500">All Fleet • Preventive</p>
                        </div>
                        <span className="text-xs font-bold text-slate-600">$0</span>
                    </div>
                </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
