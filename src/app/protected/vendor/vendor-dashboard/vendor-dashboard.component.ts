import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem, MessageService } from 'primeng/api';
import { IconField } from "primeng/iconfield";
import { InputIcon } from "primeng/inputicon";
import { InputTextModule } from 'primeng/inputtext';
import { SplitButton } from "primeng/splitbutton";
import { Button } from "primeng/button";
import { Card } from "primeng/card";
import { VendorStartisticCompnent } from './components/statistics.component';
import { TableModule } from 'primeng/table';
import { AccountService } from 'src/core/services/account.service';
import { VendorService } from 'src/core/services/vendor.service';
import { OrderService } from 'src/core/services/order.service';
import { formatDate } from 'src/utils/date-utils';
import { Dialog } from 'primeng/dialog';
import { Router } from '@angular/router';
import { CustomerOrder, OrderStatus } from '@/types/order';
import { CommonModule } from '@angular/common';
import { EmptyTableCompnent } from "./components/emptytable";
import { DateFilterComponent } from "@/components/date-filter/date-filter.component";
import { VendorDetails } from '@/types/user';

@Component({
    selector: 'app-vendor-dashboard',
    imports: [InputTextModule, FormsModule, SplitButton, Button, VendorStartisticCompnent, TableModule, CommonModule, DateFilterComponent],
    templateUrl: './vendor-dashboard.component.html',
    styleUrl: './vendor-dashboard.component.scss'
})
export class VendorDashboardComponent {

    vendorService = inject(VendorService)
    orderService = inject(OrderService)
    accountService = inject(AccountService)
    currentVendor = signal<VendorDetails>({} as VendorDetails)
    customerOrder = signal<CustomerOrder[]>([])
    hasDisplayPicture = signal<boolean>(true);
    router = inject(Router)
    messageService = inject(MessageService)
    savingAvailability = signal(false)

    // Availability reflects the vendor's real openForBusiness flag
    vendorLoaded = computed(() => !!this.currentVendor().vendorId)
    isOnline = computed(() => this.currentVendor().openForBusiness === true)
    availabilityLabel = computed(() => !this.vendorLoaded() ? 'Availability' : this.isOnline() ? 'Online' : 'Offline')
    availabilityItems = computed<MenuItem[]>(() => {
        const online = this.isOnline()
        const loaded = this.vendorLoaded()
        return [
            { label: 'Online', icon: loaded && online ? 'pi pi-check' : '', command: () => this.setAvailability(true) },
            { label: 'Offline', icon: loaded && !online ? 'pi pi-check' : '', command: () => this.setAvailability(false) }
        ]
    })

    constructor() {
        console.log('dashboard');
        this.accountService.getcurrentUser()
        const user = this.accountService.currentUser();
        console.log(user?.data.uuId);
        // this.getAllOrders()
        this.vendorService.getVendorInfo();
       // console.log('vendd', vendd);
        console.log(this.vendorService.vendorinfo());

        this.loadCurrentVendor()
        this.getRecentOrders()
    }

    loadCurrentVendor() {
        this.vendorService.refreshVendorInfo().subscribe({
            next: res => {
                const vendor = res.data?.[0]
                if (vendor) {
                    this.currentVendor.set(vendor)
                }
                this.getRecentOrders()
            }
        })
    }

    setAvailability(open: boolean) {
        const vendor = this.currentVendor()
        if (!this.vendorLoaded() || this.savingAvailability() || open === this.isOnline()) {
            return
        }

        // The API updates availability together with open days and hours, so send the existing ones
        if (!vendor.openDays || !vendor.openinghours) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Set your business hours first',
                detail: 'Add your open days and hours in Settings, Business hours, then update your availability.',
                life: 5000
            })
            return
        }

        this.savingAvailability.set(true)
        this.vendorService.updateBusinessPeriod({
            OpenForBusiness: open,
            OpenDays: vendor.openDays,
            Openinghours: vendor.openinghours
        }).subscribe({
            next: res => {
                this.savingAvailability.set(false)
                if (res.responseCode === 0) {
                    this.currentVendor.update(v => ({ ...v, openForBusiness: open }))
                    this.messageService.add({ severity: 'success', summary: 'Availability updated', detail: `You are now ${open ? 'Online' : 'Offline'}.`, life: 3000 })
                    // Confirm against the server's record
                    this.vendorService.refreshVendorInfo().subscribe(r => {
                        const fresh = r.data?.[0]
                        if (fresh) {
                            this.currentVendor.set(fresh)
                        }
                    })
                } else {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: res.description ?? 'Failed to update availability.', life: 3000 })
                }
            },
            error: () => {
                this.savingAvailability.set(false)
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update availability.', life: 3000 })
            }
        })
    }

    gotoMenuManager() {
        this.router.navigate(["/vendorside/menu-management"])
    }

    completeRegistration() {
        this.router.navigate(["/vendorside/settings/vendor-profile"])
    }
    getAllOrders() {
        this.orderService.getAllOrder().subscribe(res => {
            console.log(res);

        })
    }
    getRecentOrders() {
        let date = new Date()
        console.log(this.vendorService.vendorinfo());

        const vendor = this.vendorService.vendorinfo();

        if (vendor?.vendorId) {
            this.orderService.getOrders(vendor.vendorId, formatDate(date)).subscribe({
                next: res => {
                    // let result = res.data[0]

                    console.log('result', res);
                    this.customerOrder.set(res.data)

                }
            })
        }
    }

    getOrderStatus(id: number): any {
        return OrderStatus[id] !== undefined ? OrderStatus[id] : OrderStatus.Pending;  // Default to 'Viewer' if ID is invalid
    }


}
