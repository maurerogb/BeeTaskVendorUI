import { Component, inject, signal } from '@angular/core';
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

    items: MenuItem[] = [
        {
            label: 'Online',
            icon: 'pi pi-check'
        },
        {
            label: 'Offline',
            icon: 'pi pi-upload'
        },
    ]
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
