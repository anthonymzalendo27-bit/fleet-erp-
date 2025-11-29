
import React, { useState } from 'react';
import { Page, Trip, TripStatus, Vehicle } from './types';
import Dashboard from './components/Dashboard';
import TripManagement from './components/TripManagement';
import Operations from './components/Operations';
import FleetManagement from './components/FleetManagement';
import { 
  LayoutDashboard, 
  Briefcase, 
  Truck, 
  Settings, 
  Wallet, 
  Menu, 
  ChevronDown, 
  ChevronRight, 
  Users, 
  FileText, 
  CreditCard, 
  Wrench, 
  Droplets, 
  Receipt, 
  UserCog, 
  ShieldCheck,
  DollarSign,
  ClipboardList,
  CheckSquare,
  Activity,
  UserCheck
} from 'lucide-react';

// --- MOCK DATA ---
const MOCK_TRIPS: Trip[] = [
  {
    id: 'TRP-8392',
    customerName: 'Global Foods Inc.',
    routeFrom: 'Chicago, IL',
    routeTo: 'Detroit, MI',
    cargo: 'Frozen Goods (Temp Controlled)',
    agreedRate: 1200,
    estimatedExpenses: 450,
    status: TripStatus.DRAFT,
    dateCreated: '2023-10-24',
    advanceRequired: true,
    advanceAmount: 600,
    advancePaid: false,
    notes: 'Urgent delivery window.',
    vehicleId: 'T-101'
  },
  {
    id: 'TRP-9102',
    customerName: 'BuildRight Construction',
    routeFrom: 'Dallas, TX',
    routeTo: 'Austin, TX',
    cargo: 'Steel Beams',
    agreedRate: 850,
    estimatedExpenses: 300,
    status: TripStatus.PENDING_FINANCE,
    dateCreated: '2023-10-23',
    advanceRequired: false,
    advanceAmount: 0,
    advancePaid: false,
    notes: '',
    vehicleId: 'T-104'
  },
  {
    id: 'TRP-1120',
    customerName: 'TechHub Logistics',
    routeFrom: 'San Francisco, CA',
    routeTo: 'Reno, NV',
    cargo: 'Electronics',
    agreedRate: 2100,
    estimatedExpenses: 600,
    status: TripStatus.FINANCE_CLEARED,
    dateCreated: '2023-10-22',
    advanceRequired: true,
    advanceAmount: 1000,
    advancePaid: true,
    notes: 'High value cargo.',
    vehicleId: 'T-102'
  },
  {
    id: 'TRP-4401',
    customerName: 'MegaRetail',
    routeFrom: 'Atlanta, GA',
    routeTo: 'Miami, FL',
    cargo: 'Consumer Goods',
    agreedRate: 1800,
    estimatedExpenses: 750,
    status: TripStatus.ON_TRIP,
    dateCreated: '2023-10-20',
    advanceRequired: false,
    advanceAmount: 0,
    advancePaid: false,
    notes: '',
    vehicleId: 'T-103'
  }
];

const MOCK_VEHICLES: Vehicle[] = [
    { 
      id: 'v1', plate: 'KSA-9921', type: 'Volvo FH16', status: 'Available', fuelLevel: 90, 
      mileage: 120500, lastMaintenanceDate: '2023-09-15', nextServiceDue: '2023-12-15', healthScore: 95, location: 'Chicago Depot'
    },
    { 
      id: 'v2', plate: 'DXB-1022', type: 'Mercedes Actros', status: 'On Trip', fuelLevel: 45, 
      mileage: 85000, lastMaintenanceDate: '2023-10-01', nextServiceDue: '2024-01-01', healthScore: 88, driverName: 'John Doe', location: 'En route to Miami'
    },
    { 
      id: 'v3', plate: 'AUH-5501', type: 'Scania R500', status: 'Maintenance', fuelLevel: 10, 
      mileage: 210000, lastMaintenanceDate: '2023-08-20', nextServiceDue: '2023-10-25', healthScore: 65, location: 'Service Center A'
    },
    { 
      id: 'v4', plate: 'SHJ-3392', type: 'Man TGX', status: 'Available', fuelLevel: 100, 
      mileage: 45000, lastMaintenanceDate: '2023-10-10', nextServiceDue: '2024-02-10', healthScore: 98, location: 'Dallas Hub'
    },
    { 
      id: 'v5', plate: 'NYC-8812', type: 'Tesla Semi', status: 'On Trip', fuelLevel: 78, 
      mileage: 12000, lastMaintenanceDate: '2023-09-01', nextServiceDue: '2024-03-01', healthScore: 99, driverName: 'Sarah Smith', location: 'I-95 South'
    },
    { 
      id: 'v6', plate: 'LAX-4451', type: 'Volvo VNL', status: 'Available', fuelLevel: 30, 
      mileage: 320000, lastMaintenanceDate: '2023-07-15', nextServiceDue: '2023-10-30', healthScore: 72, location: 'LA Terminal'
    },
];

// Navigation Structure Definition
type NavItem = {
  label: string;
  icon?: any;
  page?: Page;
  children?: NavItem[];
};

const NAV_STRUCTURE: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, page: Page.DASHBOARD },
  { label: 'Fleet Management', icon: Truck, page: Page.FLEET },
  { label: 'Driver Management', icon: Users, page: Page.DRIVER },
  { 
    label: 'Trip Management', 
    icon: Briefcase, 
    page: Page.TRIP_MANAGEMENT,
    children: [
      { label: 'All Trips', icon: ClipboardList, page: Page.TRIP_ALL },
      { label: 'Sales Requests', icon: FileText, page: Page.TRIP_SALES },
      { label: 'Finance Check', icon: DollarSign, page: Page.TRIP_FINANCE },
      { label: 'CEO Approval', icon: UserCheck, page: Page.TRIP_APPROVAL },
      { label: 'Active Operations', icon: Activity, page: Page.TRIP_OPS },
    ]
  },
  { 
    label: 'Customer & Revenue Management', 
    icon: DollarSign, 
    page: Page.CUSTOMER_REVENUE,
    children: [
      { label: 'Customers', icon: Users, page: Page.CUSTOMERS },
      { label: 'Invoices', icon: FileText, page: Page.INVOICES },
      { label: 'Payments', icon: CreditCard, page: Page.PAYMENTS },
    ]
  },
  { 
    label: 'Operations / Trip Expenses', 
    icon: Wrench, 
    page: Page.OPERATIONS,
    children: [
      { 
        label: 'Maintenance',
        icon: Wrench, 
        children: [
          { label: 'Vehicle Repairs' },
          { label: 'Service History' },
          { label: 'Breakdowns' }
        ]
      },
      { 
        label: 'Fuel',
        icon: Droplets,
        children: [
          { label: 'Fuel Requests' },
          { label: 'Fuel Allocations' },
          { label: 'Fuel Usage Tracking' }
        ]
      },
      { 
        label: 'Trip Expenses',
        icon: Receipt,
        children: [
          { label: 'Allowances' },
          { label: 'Tolls' },
          { label: 'Tyres' },
          { label: 'Emergency Repairs' }
        ]
      }
    ]
  },
  { 
    label: 'Accounting', 
    icon: Wallet, 
    page: Page.ACCOUNTING,
    children: [
      { 
        label: 'Financial Transactions',
        children: [
          { label: 'Banking & Cash' },
          { label: 'Sales (A/R)' },
          { label: 'Purchases (A/P)' },
          { label: 'Fleet Expenses' }
        ]
      },
      { 
        label: 'General Ledger',
        children: [
          { label: 'Chart of Accounts' },
          { label: 'Journal Entries' },
          { label: 'Reconciliation' }
        ]
      },
      { 
        label: 'Corporate Accounting',
        children: [
          { label: 'Payroll' },
          { label: 'Fixed Assets' }
        ]
      },
      { 
        label: 'Management & Compliance',
        children: [
          { label: 'Reports & Analytics' },
          { label: 'Tax & Compliance' },
          { label: 'Audit Trail' }
        ]
      }
    ]
  },
  { label: 'Settings', icon: Settings, page: Page.SETTINGS },
  { label: 'User Management', icon: UserCog, page: Page.USER_MANAGEMENT },
];

const SidebarItem = ({ 
  item, 
  depth = 0, 
  activePage, 
  expandedMap, 
  onNavigate, 
  onToggle 
}: { 
  item: NavItem; 
  depth: number; 
  activePage: Page; 
  expandedMap: Record<string, boolean>; 
  onNavigate: (p: Page) => void;
  onToggle: (label: string) => void;
}) => {
  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedMap[item.label];
  const isActive = item.page === activePage;

  // Basic indentation + visual hierarchy
  const paddingLeft = depth === 0 ? 16 : 16 + (depth * 12);
  
  return (
    <div className="mb-0.5">
      <button
        onClick={() => {
          if (hasChildren) onToggle(item.label);
          if (item.page) onNavigate(item.page);
        }}
        className={`w-full flex items-center justify-between py-2.5 pr-3 text-sm transition-all duration-200
          ${isActive ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
          ${depth === 0 ? 'rounded-lg' : 'border-l border-slate-700 ml-3 hover:border-slate-500 rounded-r-lg'}
        `}
        style={{ paddingLeft: `${paddingLeft}px` }}
      >
        <div className="flex items-center gap-3">
          {item.icon && <item.icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />}
          <span className={`${depth > 0 && !item.icon ? 'text-slate-500 hover:text-white' : ''} ${isActive ? 'font-medium' : ''}`}>
            {item.label}
          </span>
        </div>
        {hasChildren && (
          <div className="text-slate-500">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </div>
        )}
      </button>

      {/* Recursive Children */}
      {hasChildren && isExpanded && (
        <div className="mt-1 animate-fade-in-down">
          {item.children!.map((child) => (
            <SidebarItem
              key={child.label}
              item={child}
              depth={depth + 1}
              activePage={activePage}
              expandedMap={expandedMap}
              onNavigate={onNavigate}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const PlaceholderPage = ({ title, icon: Icon }: { title: string, icon: any }) => (
  <div className="h-full flex flex-col items-center justify-center p-10 text-center animate-fade-in">
    <div className="bg-slate-100 p-6 rounded-full mb-6">
        <Icon size={64} className="text-slate-400" />
    </div>
    <h2 className="text-3xl font-bold text-slate-700 mb-2">{title}</h2>
    <p className="text-slate-500 max-w-md">
      This module is part of the comprehensive FleetFlow suite. 
      Navigate to "Trip Management" or "Operations" to see active functionality.
    </p>
  </div>
);

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.DASHBOARD);
  const [trips, setTrips] = useState<Trip[]>(MOCK_TRIPS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Track expanded state for sidebar menus
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({
    'Trip Management': true,
    'Operations / Trip Expenses': false,
    'Accounting': false,
    'Customer & Revenue Management': false
  });

  const handleToggle = (label: string) => {
    setExpandedItems(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const handleUpdateTrip = (updatedTrip: Trip) => {
    setTrips(trips.map(t => t.id === updatedTrip.id ? updatedTrip : t));
  };

  const handleCreateTrip = (newTrip: Trip) => {
    setTrips([newTrip, ...trips]);
    // Navigate to All Trips or Sales Requests after creation
    setCurrentPage(Page.TRIP_ALL);
  };

  // Helper to determine View Mode for TripManagement
  const getTripViewMode = (page: Page): 'ALL' | 'SALES' | 'FINANCE' | 'CEO' | 'OPS' => {
    switch(page) {
      case Page.TRIP_SALES: return 'SALES';
      case Page.TRIP_FINANCE: return 'FINANCE';
      case Page.TRIP_APPROVAL: return 'CEO';
      case Page.TRIP_OPS: return 'OPS';
      default: return 'ALL';
    }
  };

  const isTripPage = [Page.TRIP_MANAGEMENT, Page.TRIP_ALL, Page.TRIP_SALES, Page.TRIP_FINANCE, Page.TRIP_APPROVAL, Page.TRIP_OPS].includes(currentPage);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      {/* Sidebar */}
      <aside 
        className={`bg-slate-900 text-white transition-all duration-300 flex flex-col z-20 shadow-2xl
          ${sidebarOpen ? 'w-80' : 'w-20'}
        `}
      >
        {/* Sidebar Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className={`flex items-center gap-3 font-bold text-xl overflow-hidden whitespace-nowrap ${sidebarOpen ? 'opacity-100' : 'opacity-0 w-0'}`}>
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
               <Truck size={18} className="text-white" />
             </div>
             <span className="tracking-tight">FleetFlow</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
          {sidebarOpen ? (
            NAV_STRUCTURE.map((item) => (
              <SidebarItem 
                key={item.label}
                item={item}
                depth={0}
                activePage={currentPage}
                expandedMap={expandedItems}
                onNavigate={setCurrentPage}
                onToggle={handleToggle}
              />
            ))
          ) : (
            // Collapsed View (Icons Only)
            NAV_STRUCTURE.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                   setSidebarOpen(true);
                   if (item.page) setCurrentPage(item.page);
                }}
                className={`w-full p-3 flex justify-center rounded-lg mb-2 transition-colors relative group
                  ${item.page === currentPage ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                `}
              >
                {item.icon ? <item.icon size={20} /> : <div className="w-2 h-2 rounded-full bg-slate-500" />}
                {/* Tooltip for collapsed state */}
                <div className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                  {item.label}
                </div>
              </button>
            ))
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800">
            {sidebarOpen ? (
                <div className="bg-slate-800/50 rounded-xl p-4 text-xs text-slate-400 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-2 text-indigo-400 font-semibold">
                      <ShieldCheck size={14} />
                      <span>Gemini Pro Active</span>
                    </div>
                    <p>System operational. AI features ready.</p>
                </div>
            ) : (
                <div className="flex justify-center">
                    <ShieldCheck size={20} className="text-indigo-400" />
                </div>
            )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
          <h1 className="text-xl font-bold text-slate-800">{currentPage}</h1>
          <div className="flex items-center space-x-6">
            <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
               <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
               System Online
            </div>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-slate-700">Admin User</span>
                    <span className="text-xs text-slate-400">Logistics Corp</span>
                </div>
                <div className="h-10 w-10 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-full flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white">
                    A
                </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-slate-50/50">
          {currentPage === Page.DASHBOARD && <Dashboard trips={trips} vehicles={vehicles} />}
          {currentPage === Page.FLEET && <FleetManagement vehicles={vehicles} />}
          
          {isTripPage && (
            <TripManagement 
              trips={trips} 
              onUpdateTrip={handleUpdateTrip} 
              onCreateTrip={handleCreateTrip} 
              viewMode={getTripViewMode(currentPage)}
            />
          )}

          {currentPage === Page.OPERATIONS && <Operations vehicles={vehicles} />}
          
          {/* New Page Placeholders */}
          {currentPage === Page.DRIVER && <PlaceholderPage title="Driver Management" icon={Users} />}
          
          {/* Customer & Revenue Pages */}
          {currentPage === Page.CUSTOMER_REVENUE && <PlaceholderPage title="Customer & Revenue Management" icon={DollarSign} />}
          {currentPage === Page.CUSTOMERS && <PlaceholderPage title="Customers" icon={Users} />}
          {currentPage === Page.INVOICES && <PlaceholderPage title="Invoices" icon={FileText} />}
          {currentPage === Page.PAYMENTS && <PlaceholderPage title="Payments" icon={CreditCard} />}
          
          {currentPage === Page.ACCOUNTING && <PlaceholderPage title="Accounting" icon={Wallet} />}
          {currentPage === Page.SETTINGS && <PlaceholderPage title="Settings" icon={Settings} />}
          {currentPage === Page.USER_MANAGEMENT && <PlaceholderPage title="User Management" icon={UserCog} />}
        </div>
      </main>
    </div>
  );
};

export default App;
