import { MessageService } from 'primeng/api';
import { Component, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { TableModule } from "primeng/table";
import { AccountService } from 'src/core/services/account.service';
import { OrderService } from 'src/core/services/order.service';
import { formatDate } from 'src/utils/date-utils';
import { OrdinalDatePipe } from "../../../../pipes/ordinal-date.pipe";
import { DatePicker } from "primeng/datepicker";
import { VendorService } from 'src/core/services/vendor.service';
import { CustomerOrder, OrderStatus } from '@/types/order';
import { CommonModule } from '@angular/common';
import { Dialog } from "primeng/dialog";
import { Product } from '@/types/product';
import { ButtonModule } from 'primeng/button';
import { Tag } from "primeng/tag";
import { SignalRService } from 'src/core/services/signalr.service';
import { RatingModule } from 'primeng/rating';
import { FormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';
import { RatingService } from 'src/core/services/rating.service';
import { ParticipantType } from '@/types/rating';
import { FileUploadComponent } from "@/components/fileupload/fileupload.component";
@Component({
    selector: 'app-vendor-order',
    imports: [TableModule, OrdinalDatePipe, DatePicker, ButtonModule, CommonModule, Dialog, Tag, RatingModule, FormsModule, TextareaModule],

    templateUrl: './vendor-order.component.html',
    styleUrl: './vendor-order.component.scss'
})
export class VendorOrderComponent implements OnInit, OnDestroy {


    orderService = inject(OrderService)
    accountService = inject(AccountService)
    signalRService = inject(SignalRService)
    ratingService = inject(RatingService)
    messageService = inject(MessageService)

    readonly ratingTargetOptions = [
        { label: 'Customer', value: ParticipantType.Customer },
        { label: 'Rider', value: ParticipantType.Rider }
    ];

    productDialog = false;
    ratingDialog = false;
    selectedOrder: CustomerOrder | null = null;
    selectedRateeType: number = ParticipantType.Customer;
    ratingScore = 0;
    ratingComment = '';
    constructor() {
        this.today = new Date();
        effect(() => {
            const order = this.signalRService.newOrder();
            if (order) this.getRecentOrders();
        });
    }
    vendorService = inject(VendorService)
    customerOrder = signal<CustomerOrder[]>([])
    showDatepicker: boolean = true;
    today: any
    async ngOnInit(): Promise<void> {
        this.accountService.getcurrentUser();
        this.vendorService.getVendorInfo();
        const vendor = this.vendorService.vendorinfo();
        if (vendor?.vendorId) {
            await this.signalRService.startConnection();
            this.signalRService.joinVendorGroup(vendor.vendorId);
        }
        this.getRecentOrders();
    }

    ngOnDestroy(): void {
        this.signalRService.stopConnection();
    }
    selectedDate(evt: any) {
        console.log(evt);
        this.today = evt
        this.showDatepicker = true
        this.accountService.getcurrentUser()
        this.getRecentOrders()
    }
    changeControl() {
        this.showDatepicker = this.showDatepicker == true ? false : true
        console.log(this.showDatepicker);

    }
    openDetails(order: CustomerOrder) {
        this.selectedOrder = order;
        this.productDialog = true;
    }
sumTotal(items: any[] | undefined): number {
    if (!items) return 0;
    return items.reduce((total, item) => total + (item.totalPrice || 0), 0);
}
    openRatingDialog(order: CustomerOrder) {
        this.selectedOrder = order;
        this.selectedRateeType = ParticipantType.Customer;
        this.ratingScore = 0;
        this.ratingComment = '';
        this.ratingDialog = true;
    }

    submitRating() {
        if (!this.selectedOrder) return;

        if (this.ratingScore === 0) {
            this.messageService.add({ severity: 'warn', summary: 'No Rating', detail: 'Please select a score.', life: 3000 });
            return;
        }

        this.ratingService.rateAsVendor({
            orderId: this.selectedOrder.id,
            rateeType: this.selectedRateeType,
            score: this.ratingScore,
            comment: this.ratingComment
        }).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Rating submitted.', life: 3000 });
                this.ratingDialog = false;
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit rating.', life: 3000 });
            }
        });
    }
    getRecentOrders() {

        console.log(this.vendorService.vendorinfo());
        this.vendorService.getVendorInfo();
        const vendor = this.vendorService.vendorinfo();

        if (vendor?.vendorId) {
            this.orderService.getOrders(vendor.vendorId, formatDate(this.today)).subscribe({
                next: res => {
                    // let result = res.data[0]

                    console.log('result', res);
                    this.customerOrder.set(res.data)

                }
            })
        }
    }

    getOrderStatus(id: number | undefined): string {
        if (id === undefined) return '';
        const key = OrderStatus[id];
        return key ? key.replace(/_/g, ' ') : 'Pending';
    }

    getStatusSeverity(id: number | undefined): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
        switch (id) {
            case 0: return 'secondary';
            case 1: return 'info';
            case 2: return 'info';
            case 3: return 'warn';
            case 4: return 'warn';
            case 5: return 'contrast';
            case 6: return 'success';
            default: return 'secondary';
        }
    }

    getPaymentType(type: number | undefined): string {
        switch (type) {
            case 0: return 'Cash';
            case 1: return 'Card';
            case 2: return 'Online';
            default: return 'Unknown';
        }
    }

    getPaymentSeverity(type: number | undefined): 'success' | 'info' | 'warn' {
        switch (type) {
            case 1: return 'success';
            case 2: return 'info';
            default: return 'warn';
        }
    }

}
