import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER, of, throwError } from 'rxjs';
import { VendorDashboardComponent } from './vendor-dashboard.component';
import { VendorStartisticCompnent } from './components/statistics.component';
import { DateFilterComponent } from '@/components/date-filter/date-filter.component';
import { AccountService } from 'src/core/services/account.service';
import { OrderService } from 'src/core/services/order.service';
import { VendorService } from 'src/core/services/vendor.service';

const baseVendor = {
    vendorId: 1,
    businessName: 'Amala Sky',
    openForBusiness: true,
    openDays: 'Mon - Fri',
    openinghours: '8:00 AM - 9:00 PM'
};

describe('VendorDashboard availability', () => {
    let fixture: ComponentFixture<VendorDashboardComponent>;
    let component: VendorDashboardComponent;
    let vendorService: any;
    let messages: { add: jasmine.Spy };

    async function setup(refreshResults: any[]) {
        let call = 0;
        vendorService = {
            vendorinfo: signal<any>(null),
            getVendorInfo: jasmine.createSpy('getVendorInfo'),
            refreshVendorInfo: jasmine.createSpy('refreshVendorInfo').and.callFake(() => refreshResults[Math.min(call++, refreshResults.length - 1)]),
            updateBusinessPeriod: jasmine.createSpy('updateBusinessPeriod').and.returnValue(of({ responseCode: 0 }))
        };
        messages = { add: jasmine.createSpy('add') };

        await TestBed.configureTestingModule({
            imports: [VendorDashboardComponent],
            providers: [
                provideRouter([]),
                { provide: VendorService, useValue: vendorService },
                { provide: OrderService, useValue: { getOrders: () => of({ data: [] }), getAllOrder: () => of({}) } },
                { provide: AccountService, useValue: { getcurrentUser() {}, currentUser: signal(null) } },
                { provide: MessageService, useValue: messages }
            ]
        })
            .overrideComponent(VendorDashboardComponent, {
                remove: { imports: [VendorStartisticCompnent, DateFilterComponent] },
                add: { schemas: [NO_ERRORS_SCHEMA] }
            })
            .compileComponents();

        fixture = TestBed.createComponent(VendorDashboardComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }

    const vendorRes = (v: any) => of({ data: [{ ...baseVendor, ...v }] });

    it('shows a neutral label until the vendor has loaded', async () => {
        await setup([NEVER]);
        expect(component.availabilityLabel()).toBe('Availability');
    });

    it('shows Online when the vendor is open for business', async () => {
        await setup([vendorRes({ openForBusiness: true })]);
        expect(component.availabilityLabel()).toBe('Online');
    });

    it('shows Offline when the vendor is closed', async () => {
        await setup([vendorRes({ openForBusiness: false })]);
        expect(component.availabilityLabel()).toBe('Offline');
    });

    it('ticks only the current status in the menu', async () => {
        await setup([vendorRes({ openForBusiness: false })]);
        const [online, offline] = component.availabilityItems();
        expect(online.label).toBe('Online');
        expect(online.icon ?? '').not.toContain('pi-check');
        expect(offline.label).toBe('Offline');
        expect(offline.icon).toContain('pi-check');
    });

    it('switches to Offline, sending the existing days and hours with the change', async () => {
        await setup([vendorRes({ openForBusiness: true }), vendorRes({ openForBusiness: false })]);
        component.setAvailability(false);
        expect(vendorService.updateBusinessPeriod).toHaveBeenCalledWith({
            OpenForBusiness: false,
            OpenDays: 'Mon - Fri',
            Openinghours: '8:00 AM - 9:00 PM'
        });
        expect(component.availabilityLabel()).toBe('Offline');
        expect(messages.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'success' }));
    });

    it('does nothing when the vendor is already in the chosen status', async () => {
        await setup([vendorRes({ openForBusiness: true })]);
        component.setAvailability(true);
        expect(vendorService.updateBusinessPeriod).not.toHaveBeenCalled();
    });

    it('asks the vendor to set business hours first when none exist', async () => {
        await setup([vendorRes({ openForBusiness: false, openDays: '', openinghours: null })]);
        component.setAvailability(true);
        expect(vendorService.updateBusinessPeriod).not.toHaveBeenCalled();
        expect(messages.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'warn' }));
        expect(component.availabilityLabel()).toBe('Offline');
    });

    it('keeps the old status and reports the error when the server rejects the change', async () => {
        await setup([vendorRes({ openForBusiness: true })]);
        vendorService.updateBusinessPeriod.and.returnValue(of({ responseCode: 5, description: 'Not allowed' }));
        component.setAvailability(false);
        expect(component.availabilityLabel()).toBe('Online');
        expect(messages.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'error', detail: 'Not allowed' }));
    });

    it('keeps the old status and reports the error when the request fails', async () => {
        await setup([vendorRes({ openForBusiness: true })]);
        vendorService.updateBusinessPeriod.and.returnValue(throwError(() => new Error('network')));
        component.setAvailability(false);
        expect(component.availabilityLabel()).toBe('Online');
        expect(messages.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'error' }));
    });
});
