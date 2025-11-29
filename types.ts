
export enum TripStatus {
  DRAFT = 'Draft', // Sales
  PENDING_FINANCE = 'Pending Finance Check', // Finance
  FINANCE_CLEARED = 'Finance Cleared', // CEO
  APPROVED = 'Approved by CEO', // Finance (Disbursement)
  FUNDS_RELEASED = 'Funds Released', // Operations
  ON_TRIP = 'On Trip', // Operations/Driver
  DELIVERED = 'Delivered', // Operations (Proof of delivery)
  COMPLETED = 'Trip Completed' // Finance (Final Invoice)
}

export interface Customer {
  id: string;
  name: string;
  creditRating: 'A' | 'B' | 'C'; // A = Good, C = Risky
  outstandingBalance: number;
}

export interface Trip {
  id: string;
  customerName: string;
  routeFrom: string;
  routeTo: string;
  cargo: string;
  agreedRate: number; // Revenue
  estimatedExpenses: number;
  status: TripStatus;
  dateCreated: string;
  vehicleId?: string;
  driverName?: string;
  advanceRequired: boolean;
  advanceAmount: number;
  advancePaid: boolean;
  notes: string;
  riskScore?: number; // AI Generated
}

export interface Vehicle {
  id: string;
  plate: string;
  type: string;
  status: 'Available' | 'On Trip' | 'Maintenance';
  fuelLevel: number;
  mileage: number;
  lastMaintenanceDate: string;
  nextServiceDue: string;
  driverName?: string;
  location?: string;
  healthScore: number; // 0-100
}

export enum Page {
  DASHBOARD = 'Dashboard',
  OPERATIONS = 'Operations / Trip Expenses',
  FLEET = 'Fleet Management',
  DRIVER = 'Driver Management',
  
  // Trip Management Sub-pages
  TRIP_MANAGEMENT = 'Trip Management', 
  TRIP_ALL = 'All Trips',
  TRIP_SALES = 'Sales / Requests',
  TRIP_FINANCE = 'Finance Pending',
  TRIP_APPROVAL = 'CEO Approval',
  TRIP_OPS = 'Active Operations',

  CUSTOMER_REVENUE = 'Customer & Revenue Management',
  CUSTOMERS = 'Customers',
  INVOICES = 'Invoices',
  PAYMENTS = 'Payments',
  
  ACCOUNTING = 'Accounting',
  SETTINGS = 'Settings',
  USER_MANAGEMENT = 'User Management'
}
