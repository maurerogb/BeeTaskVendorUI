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
    email: string;
    userName: string;
    phoneNumber: string;
    regSource: number;
    uuId: string;
    fullName: string;
}


export interface VendorDetails {
    CuisineType: string;
    businessPhone: string;
    RestaurantBio: string;
    uuid:            string;
    businessName:    string;
    businessTypeId:  number;
    businessAddress: string;
    phoneNumber:     string;
    city:            string;
    localGovArea:    string;
    regionOrState:   string;
    country:         string;
    businessLogo:    string;
    cacCertificate:  string;
    isActive:        boolean;
    openingTime:     string;
    closingTime:     string;
    openDays:        string;
    displayPicture:  string;
    prepTime:        string;
    rating:          number;
    vendorId:         number;
}

