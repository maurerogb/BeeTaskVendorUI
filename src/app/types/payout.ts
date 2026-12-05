export enum PayoutFrequency {
    Daily = 1,
    Weekly = 2,
    Monthly = 3
}

export enum PayoutStatus {
    Pending = 0,
    Processing = 1,
    Completed = 2,
    Failed = 3
}

export enum ChangeRequestStatus {
    Pending = 0,
    Approved = 1,
    Rejected = 2
}

export enum PartyType {
    Vendor = 1,
    Rider = 2
}

export interface Payout {
    id: number;
    payoutCode: string;
    partyType: PartyType;
    partyId: number;
    totalAmount: number;
    transactionCount: number;
    status: PayoutStatus;
    frequency: PayoutFrequency;
    initiatedAt: string;
    completedAt?: string;
    payoutReference?: string;
    bankAccountNumber: string;
    bankCode: string;
    accountName: string;
    failureReason?: string;
}

export interface PayoutConfig {
    id: number;
    partyType: PartyType;
    partyId: number;
    payoutFrequency: PayoutFrequency;
    bankAccountNumber: string;
    bankCode: string;
    accountName: string;
    bankName: string;
    createdAt: string;
    updatedAt?: string;
}

export interface FrequencyChangeRequestDto {
    partyType: PartyType;
    partyId: number;
    requestedFrequency: PayoutFrequency;
}

export interface UpdateBankDetailsDto {
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountName: string;
}
