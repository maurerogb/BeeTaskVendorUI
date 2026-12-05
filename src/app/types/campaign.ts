export enum DiscountType {
    Percentage = 0,
    FixedAmount = 1
}

export enum EligibilityRule {
    None = 0,
    NewCustomersOnly = 1,
    MinimumPurchaseAmount = 2,
    NewCustomerAndMinPurchase = 3
}

export enum CampaignStatus {
    Draft = 0,
    Active = 1,
    Paused = 2,
    Expired = 3,
    Cancelled = 4
}

export interface Campaign {
    id: number;
    vendorId: number;
    campaignCode: string;
    campaignName: string;
    description: string;
    startDate: string;
    endDate: string;
    discountType: DiscountType;
    discountValue: number;
    minPurchaseAmount: number | null;
    eligibilityRule: EligibilityRule;
    totalUsageLimit: number | null;
    perUserUsageLimit: number | null;
    applicableProductIds: number[];
    status: CampaignStatus;
    isActive: boolean;
    currentUsageCount: number;
    revenueImpact: number;
    createdOn: string;
    updatedOn: string;
}

export interface CampaignUsageLog {
    id: number;
    campaignId: number;
    customerId: string;
    customerUuId: string;
    customerName: string;
    orderCode: string;
    discountApplied: number;
    orderTotalBeforeDiscount: number;
    usedOn: string;
    ipAddress: string;
    isFlagged: boolean;
    fraudNote: string;
}

export interface CampaignPerformance {
    totalUsageCount: number;
    totalRevenueImpact: number;
    uniqueCustomers: number;
}
