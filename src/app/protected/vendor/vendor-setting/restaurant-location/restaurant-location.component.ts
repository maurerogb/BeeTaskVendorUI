import { DefaultItem } from '@/types/blog';
import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { CountryService } from 'src/core/services/country.service';
import { VendorService } from 'src/core/services/vendor.service';

@Component({
    selector: 'app-restaurant-location',
    imports: [ReactiveFormsModule, DecimalPipe],
    templateUrl: './restaurant-location.component.html',
    styleUrl: './restaurant-location.component.scss'
})
export class RestaurantLocationComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly vendorService = inject(VendorService);
    private readonly countryService = inject(CountryService);
    private readonly messageService = inject(MessageService);
    private readonly sanitizer = inject(DomSanitizer);

    editing = signal(false);
    submitting = signal(false);
    selectedLocation = signal('');
    selectedCoordinates = signal('');
    selectedLat = signal<number | null>(null);
    selectedLng = signal<number | null>(null);

    states = signal<DefaultItem[]>([]);
    lgas = signal<DefaultItem[]>([]);
    cities = signal<DefaultItem[]>([]);

    // Track IDs only for cascading — payload uses names
    selectedStateId: number | null = null;
    selectedLgaId: number | null = null;

    geoSupported = typeof navigator !== 'undefined' && !!navigator.geolocation;
    locating = signal(false);

    locationForm: FormGroup = this.fb.group({
        businessAddress: ['', Validators.required],
        regionOrState:   ['', Validators.required],
        localGovArea:    ['', Validators.required],
        city:            ['', Validators.required],
        country:         ['Nigeria'],
        latitude:        [null],
        longitude:       [null]
    });

    ngOnInit() {
        this.vendorService.getVendorInfo();
        this.loadCurrentAddress();
    }

    loadCurrentAddress() {
        const vd = this.vendorService.vendorinfo();
        if (!vd) return;
        const parts = [vd.businessAddress, vd.city, vd.localGovArea, vd.regionOrState, vd.country];
        this.selectedLocation.set(parts.filter(Boolean).join(', '));
        this.selectedCoordinates.set(vd.latitude && vd.longitude ? `${vd.latitude}, ${vd.longitude}` : '');
        this.selectedLat.set(vd.latitude ?? null);
        this.selectedLng.set(vd.longitude ?? null);
    }

    getMapUrl(lat: number | null | undefined, lng: number | null | undefined): SafeResourceUrl | null {
        if (!lat || !lng) return null;
        return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`);
    }

    enableEdit() {
        const vd = this.vendorService.vendorinfo();
        this.locationForm.patchValue({
            businessAddress: vd?.businessAddress ?? '',
            regionOrState:   vd?.regionOrState   ?? '',
            localGovArea:    vd?.localGovArea     ?? '',
            city:            vd?.city             ?? '',
            country:         vd?.country          ?? 'Nigeria',
            latitude:        vd?.latitude          ?? null,
            longitude:       vd?.longitude         ?? null
        });
        this.editing.set(true);
        this.getStates();
    }

    cancelEdit() {
        this.editing.set(false);
        this.locationForm.reset({ country: 'Nigeria' });
        this.selectedStateId = null;
        this.selectedLgaId = null;
        this.lgas.set([]);
        this.cities.set([]);
    }

    useDeviceLocation() {
        if (!this.geoSupported) return;

        this.locating.set(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                this.locating.set(false);
                const { latitude, longitude } = position.coords;
                this.locationForm.patchValue({ latitude, longitude });
                this.messageService.add({
                    severity: 'success',
                    summary: 'Location captured',
                    detail: 'Your device location has been pinned. Select your address below to finish.',
                    life: 4000
                });
            },
            (error) => {
                this.locating.set(false);
                const detail = error.code === error.PERMISSION_DENIED
                    ? 'Location permission was denied. You can enter your address manually below.'
                    : 'Could not get your device location. Please enter your address manually below.';
                this.messageService.add({ severity: 'error', summary: 'Location unavailable', detail, life: 4000 });
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }

    clearDeviceLocation() {
        this.locationForm.patchValue({ latitude: null, longitude: null });
    }

    onStateChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        const id = +select.value;
        const name = select.options[select.selectedIndex].text;

        this.selectedStateId = id;
        this.selectedLgaId = null;
        this.lgas.set([]);
        this.cities.set([]);
        this.locationForm.patchValue({ regionOrState: name, localGovArea: '', city: '' });

        if (id) this.getLgas(id);
    }

    onLgaChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        const id = +select.value;
        const name = select.options[select.selectedIndex].text;

        this.selectedLgaId = id;
        this.cities.set([]);
        this.locationForm.patchValue({ localGovArea: name, city: '' });

        if (id) this.getCities(id);
    }

    onCityChange(event: Event) {
        const select = event.target as HTMLSelectElement;
        const name = select.options[select.selectedIndex].text;
        this.locationForm.patchValue({ city: name });
    }

    save() {
        this.locationForm.markAllAsTouched();
        if (this.locationForm.invalid) return;

        this.submitting.set(true);
        this.vendorService.updateLocation(this.locationForm.value).subscribe({
            next: (res: any) => {
                this.submitting.set(false);
                if (res?.isSuccess || res?.result?.responseCode === 0) {
                    const val = this.locationForm.value;
                    const parts = [val.businessAddress, val.city, val.localGovArea, val.regionOrState, val.country];
                    this.selectedLocation.set(parts.filter(Boolean).join(', '));
                    this.selectedCoordinates.set(val.latitude && val.longitude ? `${val.latitude}, ${val.longitude}` : '');
                    this.selectedLat.set(val.latitude ?? null);
                    this.selectedLng.set(val.longitude ?? null);
                    this.editing.set(false);
                    this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'Location updated successfully.', life: 3000 });
                }
            },
            error: () => {
                this.submitting.set(false);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update location.', life: 3000 });
            }
        });
    }

    isInvalid(field: string): boolean {
        const ctrl = this.locationForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    private getStates() {
        this.countryService.getStates().subscribe({
            next: (resp: any) => {
                if (resp.result?.responseCode === 0) this.states.set(resp.result.data);
            }
        });
    }

    private getLgas(stateId: number) {
        this.countryService.getLGA(stateId).subscribe({
            next: (resp: any) => {
                if (resp.result?.responseCode === 0) this.lgas.set(resp.result.data);
            }
        });
    }

    private getCities(lgaId: number) {
        this.countryService.getCities(lgaId).subscribe({
            next: (resp: any) => {
                if (resp.result?.responseCode === 0) this.cities.set(resp.result.data);
            }
        });
    }
}
