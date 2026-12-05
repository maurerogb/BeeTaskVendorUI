import { ApiResponse } from '@/types/response';
import { inject, Injectable, signal } from '@angular/core';
import { BaseService } from './base.service';
import { Bank, VendorDetails } from '@/types/user';
import { AccountService } from './account.service';
import { tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class VendorService {
    http = inject(BaseService);
    account = inject(AccountService)
    public vendorinfo = signal<VendorDetails | null>(null)

    getVendor(uuid: any) {
        return this.http.get<ApiResponse<VendorDetails>>(`Vendors/${uuid}`)
    }

    getCurrentVendor() {
        return this.http.get<ApiResponse<VendorDetails[]>>(`Vendors/current`)
    }
    ///api/Vendors/min-allowed-order-amount/{minOrderAmount}
    addVendor(data: any) {
        return this.http.post<ApiResponse<any>>(`Vendors`, data)
    }

    updateMinOrderAmount(data: any) {
        return this.http.put<ApiResponse<any>>(`Vendors/min-allowed-order-amount/${data}`, data)
    }

    getBusinessTypes() {
        return this.http.get<ApiResponse<any>>(`BusinessType`)
    }

    updateBusinessDoc(data: any) {
        const uuid = this.account.currentUser()?.userId;
        return this.http.put<ApiResponse<any>>(`Vendors/BusinessDoc/${uuid}`, data)
    }

    updateBusinessInfo(data: any) {
        return this.http.put<ApiResponse<any>>(`Vendors/BusinessInfo`, data)
    }

    updateLocation(data: any) {
        return this.http.put<ApiResponse<any>>(`Vendors/UpdateBusinessLocation`, data)
    }
    updateBusinessPeriod(data: any) {
        return this.http.put<ApiResponse<any>>(`Vendors/UpdateBusinessPeriod`, data)
    }

    updateBankDetails(data: any) {
        return this.http.put<ApiResponse<any>>(`Vendors/update-bank-details`, data)
    }

    getBanks() {
        return this.http.get<ApiResponse<Bank[]>>(`Banks/GetAll`)
    }

    getVendorInfo() {
        console.log('vendorinfo ', this.vendorinfo());

        if (this.vendorinfo() === null) {
            let sd = localStorage.getItem('vendor-details');
            if (sd !== null) {
                const vendordetails = JSON.parse(sd) ?? ''
                return this.vendorinfo.set(vendordetails);
            }
        }
    }

    refreshVendorInfo() {
        return this.getCurrentVendor().pipe(
            tap(res  => {
                if (res.data) {
                    const user: VendorDetails = res.data[0]
                    this.vendorinfo.set(user);
                    localStorage.setItem('vendor-details', JSON.stringify(user));
                }
            })
        );
    }
}
