export interface SubmitRating {
    orderId: number;
    ratedUserId: string;
    raterUserId: string;
    rating: number;
    comment: string;
    ratingType: RatingType;
}

export interface RatingRecord {
    id: number;
    orderId: number;
    orderCode: string;
    raterType: string;
    raterId: number;
    raterName: string;
    rateeType: string;
    rateeId: number;
    score: number;
    comment: string;
    createdOn: string;
}

export interface VendorRatingsResponse {
    rateeId: number;
    rateeType: string;
    averageScore: number;
    totalRatings: number;
    ratings: RatingRecord[];
}

export enum RatingType {
    VendorToCustomer = 1,
    VendorToRider = 2,
    CustomerToVendor = 3,
    RiderToVendor = 4
}

export enum ParticipantType {
    Customer = 0,
    Vendor = 1,
    Rider = 2
}

export interface VendorRating {
    orderId: number;
    rateeType: number;
    score: number;
    comment: string;
}
