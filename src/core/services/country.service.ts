import { inject, Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { CountryRes } from '@/types/blog';

@Injectable({
    providedIn: 'root'
})
export class CountryService {
    http = inject(BaseService);
    urlPrefix = 'Country/'

    getStates() {
        return this.http.get<CountryRes>(`${this.urlPrefix}GetStatesByCountryId/1`)
    }

    getLGA(stateid: number) {
        return this.http.get<CountryRes>(`${this.urlPrefix}GetLocalGovornmentByStateId/${stateid}`)
    }
    getCities(lgaId: number) {
        return this.http.get<CountryRes>(`${this.urlPrefix}GetCitiesByLGId/${lgaId}`)
    }


}
