import { inject, Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { ApiResponse } from '@/types/response';
import { RatingRecord, SubmitRating, VendorRating, VendorRatingsResponse } from '@/types/rating';

@Injectable({
    providedIn: 'root'
})
export class RatingService {
    http = inject(BaseService);

    rateCustomer(data: SubmitRating) {
        return this.http.post<ApiResponse<any>>('Rating/rate-customer', data);
    }

    rateRider(data: SubmitRating) {
        return this.http.post<ApiResponse<any>>('Rating/rate-rider', data);
    }

    rateAsVendor(data: VendorRating) {
        return this.http.post<ApiResponse<any>>('Rating/vendor', data);
    }

    getRatingsGivenByVendor(vendorUserId: string) {
        return this.http.get<ApiResponse<RatingRecord[]>>(`Rating/vendor`);
    }

    getRatingsReceivedByVendor(typeId: number) {
        return this.http.get<ApiResponse<VendorRatingsResponse>>(`Rating/vendor/me?type=${typeId}`);
    }
}
