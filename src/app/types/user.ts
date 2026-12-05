import { Message } from './message';

export interface User {
    id: number;
    name: string;
    image: string;
    status: string;
    messages: Message[];
    lastSeen: string;
}

export interface RegisterUser {
    fullName: string,
    emailAddress: string,
    phoneNumber: string,
    regSource: number,
    password: string,
    userName: string
}

export interface UserCred {

    phoneNumber: string,
    password: string,
}

export interface ValideOtp {
    UserName: string,
    otp: string
}
export interface ResendOtp {
    userName: string,
    phoneNumber: string
}
export interface UserLogin {
    userId: string;
    token: string;
    isSuccess: boolean;
    message: string;
    data: Data;
}

export interface Data {
    emailAddress: string;
    userName: string;
    phoneNumber: string;
    regSource: number;
    uuId: string;
    fullName: string;
}


export interface VendorDetails {
    vendorId: number
    uuid: string
    businessName: string
    businessTypeId: number
    businessAddress: string
    phoneNumber: string
    city: string
    localGovArea: string
    regionOrState: string
    country: string
    businessLogo: string
    cacCertificate: string
    openinghours: string | null
    cuisineType: string | null
    restaurantBio: string | null
    openDays: string | null
    displayPicture: any
    prepTime: any
    rating: number
    createdOn: string
    approvedOn: string
    updatedOn: string
    status: number
    businessCategory: string
    minOrderValue: number
    cacComfirmationStatus: number
    fhCertComfirmationStatus: number
    openForBusiness: boolean
    fhCertificate: any
    accountNumber: string
    accountName: string
    bankName: string
    latitude: number
    longitude: number
    businessPhone: string;
    CACComfirmationStatus: number;
    foodHandlingPermitStatus: number;
    bankAccountConfirmationStatus: number;
    isActive: boolean;
    openingTime: string;
    closingTime: string;
}

export type BusinessPeriod = Pick<VendorDetails, 'openingTime' | 'closingTime'>

export interface Bank {
    id: number
    bankName: string
    isActive: boolean
}

