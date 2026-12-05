import { inject, Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { ApiResponse } from '@/types/response';
import { Campaign, CampaignPerformance, CampaignUsageLog } from '@/types/campaign';

@Injectable({
    providedIn: 'root'
})
export class CampaignService {
    private readonly http = inject(BaseService);

    // Scoped to authenticated vendor via JWT — no vendorId in URL
    getCampaigns() {
        return this.http.get<ApiResponse<Campaign[]>>('Campaign');
    }

    getCampaignById(id: number) {
        return this.http.get<ApiResponse<Campaign>>(`Campaign/${id}`);
    }

    createCampaign(data: Partial<Campaign>) {
        return this.http.post<ApiResponse<Campaign>>('Campaign', data);
    }

    updateCampaign(id: number, data: Partial<Campaign>) {
        return this.http.put<ApiResponse<Campaign>>(`Campaign/${id}`, data);
    }

    deleteCampaign(id: number) {
        return this.http.delete<ApiResponse<any>>(`Campaign/${id}`);
    }

    // Separate activate / deactivate per plan (Step 7)
    activateCampaign(id: number) {
        return this.http.put<ApiResponse<Campaign>>(`Campaign/${id}/activate`, {});
    }

    deactivateCampaign(id: number) {
        return this.http.put<ApiResponse<Campaign>>(`Campaign/${id}/deactivate`, {});
    }

    getCampaignPerformance(id: number) {
        return this.http.get<ApiResponse<CampaignPerformance>>(`Campaign/${id}/performance`);
    }

    getCampaignUsageLogs(id: number) {
        return this.http.get<ApiResponse<CampaignUsageLog[]>>(`Campaign/${id}/logs`);
    }
}
