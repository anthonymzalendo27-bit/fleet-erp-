import React, { useEffect, useState } from 'react';
import { Trip, TripStatus, Vehicle } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Truck, AlertTriangle, DollarSign, Sparkles } from 'lucide-react';
import { generateFleetInsights } from '../services/geminiService';

interface DashboardProps {
  trips: Trip[];
  vehicles: Vehicle[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Dashboard: React.FC<DashboardProps> = ({ trips, vehicles }) => {
  const [insight, setInsight] = useState("Analyzing fleet data...");
  
  const activeTrips = trips.filter(t => t.status === TripStatus.ON_TRIP).length;
  const pendingApproval = trips.filter(t => t.status === TripStatus.FINANCE_CLEARED).length;
  const maintenance = vehicles.filter(v => v.status === 'Maintenance').length;
  
  const totalRevenue = trips.reduce((acc, t) => acc + t.agreedRate, 0);
  const totalExpenses = trips.reduce((acc, t) => acc + t.estimatedExpenses, 0);

  const revenueData = [
    { name: 'Revenue', value: totalRevenue },
    { name: 'Expenses', value: totalExpenses },
    { name: 'Profit', value: totalRevenue - totalExpenses },
  ];

  const statusData = [
    { name: 'Draft', value: trips.filter(t => t.status === TripStatus.DRAFT).length },
    { name: 'Finance Check', value: trips.filter(t => t.status === TripStatus.PENDING_FINANCE).length },
    { name: 'Approved', value: trips.filter(t => t.status === TripStatus.APPROVED).length },
    { name: 'On Trip', value: trips.filter(t => t.status === TripStatus.ON_TRIP).length },
  ];

  useEffect(() => {
    // Simulate fetching insights on mount
    const fetchInsight = async () => {
      const stats = `Active Trips: ${activeTrips}, Revenue: $${totalRevenue}, Maintenance: ${maintenance} vehicles.`;
      const result = await generateFleetInsights(stats);
      setInsight(result);
    };
    fetchInsight();
  }, [activeTrips, totalRevenue, maintenance]);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* AI Pulse Widget */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white shadow-lg flex items-start gap-4">
        <div className="p-3 bg-white/20 rounded-full">
            <Sparkles size={24} className="text-yellow-300" />
        </div>
        <div>
            <h3 className="font-bold text-lg mb-1">Gemini Fleet Pulse</h3>
            <p className="text-blue-100 leading-relaxed max-w-3xl">{insight}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Active Trips</p>
            <h3 className="text-2xl font-bold text-slate-800">{activeTrips}</h3>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
            <Truck size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Pending CEO Approval</p>
            <h3 className="text-2xl font-bold text-slate-800">{pendingApproval}</h3>
          </div>
          <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
            <AlertTriangle size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Est. Monthly Profit</p>
            <h3 className="text-2xl font-bold text-emerald-600">${(totalRevenue - totalExpenses).toLocaleString()}</h3>
          </div>
          <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
            <TrendingUp size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Vehicles in Maint.</p>
            <h3 className="text-2xl font-bold text-red-600">{maintenance}</h3>
          </div>
          <div className="bg-red-50 p-3 rounded-lg text-red-600">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Financial Overview</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Bar dataKey="value" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Trip Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;