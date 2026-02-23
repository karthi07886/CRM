
export interface Deal {
  id: string;
  amount: number;
  status: 'Negotiation' | 'Discovery' | 'Closing' | 'Closed Won' | 'Closed Lost';
  date: string;
  ownerInitials: string;
}

export interface Recommendation {
  nextProduct: string;
  crossSell: string[];
  purchaseProbability: number;
  expectedRevenue: number;
  referenceCustomers: string[];
}

export interface Transition {
  from: string;
  to: string;
  date: string;
}

export interface HealthScore {
  label: string;
  value: number;
  color: string;
}
