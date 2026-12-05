import { inject, Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { ApiResponse } from '@/types/response';
import { FrequencyChangeRequestDto, Payout, PayoutConfig, PartyType, UpdateBankDetailsDto } from '@/types/payout';

@Injectable({ providedIn: 'root' })
export class PayoutService {
    private http = inject(BaseService);

    getPayouts(partyType: PartyType, partyId: number) {
        return this.http.get<ApiResponse<Payout[]>>(`payout/party/${partyType}/${partyId}`);
    }

    getPayoutConfig(partyType: PartyType, partyId: number) {
        return this.http.get<ApiResponse<PayoutConfig>>(`payout-frequency/config/${partyType}/${partyId}`);
    }

    submitFrequencyChangeRequest(data: FrequencyChangeRequestDto) {
        return this.http.post<ApiResponse<any>>(`payout-frequency/request`, data);
    }

    runBatch() {
        return this.http.post<ApiResponse<any>>(`payout/run-batch`, {});
    }
}
