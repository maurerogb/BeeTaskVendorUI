import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Select } from 'primeng/select';
import { DateFilterComponent } from "@/components/date-filter/date-filter.component";
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { MessageService } from 'primeng/api';
import { VendorService } from 'src/core/services/vendor.service';
import { AccountService } from 'src/core/services/account.service';

@Component({
    selector: 'app-businesshour',
    imports: [ReactiveFormsModule, Select, ToggleSwitchModule, CommonModule, DateFilterComponent],
    templateUrl: './businesshour.component.html',
    styleUrl: './businesshour.component.scss'
})
export class BusinesshourComponent {
    toggleProduct(arg0: any) {
        throw new Error('Method not implemented.');
    }
    days = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    ];
    vendorService = inject(VendorService)
    accountService = inject(AccountService)
    messageService = inject(MessageService)
    dayRanges: string[] = [];
    selectedRange: string | null = null;

    businessHours: string[] = [];
    selectedHours: string | null = null;
    product: any;

    bPForm: FormGroup;

    constructor(private bf: FormBuilder) {
        this.bPForm = this.bf.group({
            OpenForBusiness: [true, Validators.required],
            OpenDays: ['', Validators.required],
            Openinghours: ['', Validators.required]
        })
    }

    ngOnInit() {
        this.setBusinessRegularHours();
        this.generateBusinessHourRanges();
        this.buildDayRanges();
    }
    setBusinessRegularHours() {

        this.vendorService.getVendorInfo();
        const vendorData : any = this.vendorService.vendorinfo();
        console.log('vendor id', vendorData);
        this.bPForm.patchValue({
            OpenForBusiness: vendorData?.openForBusiness || false,
            OpenDays: vendorData?.openDays || '',
            Openinghours:  vendorData
            ?.openinghours || ''

    });

}
    buildDayRanges() {
        for (let i = 0; i < this.days.length; i++) {
            for (let j = i; j < this.days.length; j++) {
                this.dayRanges.push(`${this.days[i]} - ${this.days[j]}`);
            }
        }
    }

    updateBusinessPeriod() {
        this.bPForm.markAllAsTouched();
        if (this.bPForm.invalid) return;

        const data = {
            ...this.bPForm?.value,
        }
        this.vendorService.updateBusinessPeriod(data).subscribe({
            next: res => {
                if (res.responseCode === 0) {
                    const detail = data.OpenForBusiness
                        ? `Business hours set to ${data.OpenDays}, ${data.Openinghours}.`
                        : 'Business marked as closed — no hours are currently set.';
                    this.messageService.add({ severity: 'success', summary: 'Success', detail, life: 3000 });
                } else {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: res.description ?? 'Failed to update business hours.', life: 3000 });
                }
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update business hours.', life: 3000 });
            }
        });
    }
    generateBusinessHourRanges() {
        const startTimes = this.generateTimes(6, 12);   // 6am–12pm
        const endTimes = this.generateTimes(15, 23);    // 3pm–11pm

        for (let start of startTimes) {
            for (let end of endTimes) {
                if (end.raw > start.raw) {
                    this.businessHours.push(`${start.label} - ${end.label}`);
                }
            }
        }
    }

    generateTimes(startHour: number, endHour: number) {
        const results: { raw: number; label: string }[] = [];

        for (let h = startHour; h <= endHour; h++) {
            const period = h < 12 ? 'am' : 'pm';
            const displayHour = h % 12 === 0 ? 12 : h % 12;

            results.push({
                raw: h,
                label: `${displayHour}${period}`
            });
        }

        return results;
    }
}
