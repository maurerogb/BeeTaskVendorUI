import { CommonModule } from "@angular/common";
import { Component, inject, OnInit } from "@angular/core";
import { OrderService } from "src/core/services/order.service";
import { DailyMetric } from "@/types/order";


@Component({
    selector:'bt-start',
    imports:[CommonModule,],
    template:`<div *ngFor="let stat of stats"  class="col-span-12 md:col-span-4">
        <div class="card col-span-3 shadow-md">
            <div class="flex  items-center p-4">

                <div class="text-left gap-y-2 font-bold flex flex-col">
                    <span class="text-lg ">{{stat.label}}</span>
                    <span class="text-4xl  mt-2">{{stat.amount | number}}</span>
                    <span class="text-sm  mt-2"> <i class="font-bold !text-sm pi pr-1" [ngClass]="stat.ratio < 0 ? 'pi-arrow-down text-red-500' : 'pi-arrow-up text-green-500'"></i> {{stat.ratio | number:'1.0-2' }}% VS Yesterday</span>
                </div>
            </div>

        </div>
    </div>`,
     host: {
        class: 'col-span-12 grid grid-cols-12 gap-4'
    }
})

export class VendorStartisticCompnent implements OnInit {

    private readonly orderService = inject(OrderService)

    stats = [
        {
            icon: 'pi pi-twitter',
            iconClass: 'text-muted-color',
            amount: 0,
            label: 'Order',
            ratio: 0
        },
          {
            icon: 'pi pi-twitter',
            iconClass: 'text-muted-color',
            amount: 0,
            label: 'Revenue',
            ratio: 0,
        },
          {
            icon: 'pi pi-twitter',
            iconClass: 'text-muted-color',
            amount: 0,
            label: 'Completed Delivery',
            ratio: 0,
        }
    ]

    ngOnInit() {
        this.orderService.getDailySummary().subscribe({
            next: res => {
                const d = res.data
                this.update(0, d?.orders)
                this.update(1, d?.revenue)
                this.update(2, d?.completedDeliveries)
            },
            error: err => console.error('Failed to load daily summary', err)
        })
    }

    private update(index: number, metric?: DailyMetric) {
        this.stats[index] = { ...this.stats[index], amount: metric?.today ?? 0, ratio: metric?.changePercentage ?? 0 }
    }
}
