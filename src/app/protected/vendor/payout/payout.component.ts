import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Select } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { AccountService } from 'src/core/services/account.service';
import { VendorService } from 'src/core/services/vendor.service';
import { PayoutService } from 'src/core/services/payout.service';
import { MaskNumberPipe } from '../../../../pipes/mask-number';
import {
    FrequencyChangeRequestDto,
    Payout,
    PayoutConfig,
    PayoutFrequency,
    PayoutStatus,
    PartyType
} from '@/types/payout';
import { VendorDetails } from '@/types/user';

@Component({
    selector: 'app-payout',
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TableModule,
        Dialog,
        ButtonModule,
        Tag,
        Select,
        InputTextModule,
        MaskNumberPipe
    ],
    templateUrl: './payout.component.html',
    styleUrl: './payout.component.scss'
})
export class PayoutComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly accountService = inject(AccountService);
    private readonly vendorService = inject(VendorService);
    private readonly payoutService = inject(PayoutService);
    private readonly messageService = inject(MessageService);

    payouts = signal<Payout[]>([]);
    config = signal<PayoutConfig | null>(null);
    loading = signal(false);
    submitting = signal(false);
    vendorDetails = signal<VendorDetails | null>(null);

    showFrequencyDialog = false;
    showBankDialog = false;
    selectedFrequency: PayoutFrequency | null = null;

    readonly PayoutStatus = PayoutStatus;
    readonly PayoutFrequency = PayoutFrequency;

    frequencyOptions = [
        { label: 'Daily', value: PayoutFrequency.Daily },
        { label: 'Weekly (every Monday)', value: PayoutFrequency.Weekly },
        { label: 'Monthly (1st of month)', value: PayoutFrequency.Monthly }
    ];

    bankForm: FormGroup = this.fb.group({
        bankName: ['', Validators.required],
        // bankCode: ['', Validators.required],
        accountNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
        accountName: ['', Validators.required]
    });

    ngOnInit() {
        this.accountService.getcurrentUser();
        this.vendorService.getVendorInfo();
        this.loadData();
    }

    private get vendorId(): number {
        return this.vendorService.vendorinfo()?.vendorId ?? 0;
    }

    loadData() {
        if (!this.vendorId) return;
        this.loading.set(true);

        this.payoutService.getPayoutConfig(PartyType.Vendor, this.vendorId).subscribe({
            next: res => this.config.set(res.data),
            error: () => {}
        });

        this.vendorDetails.set(this.vendorService.vendorinfo() ?? null);

        this.payoutService.getPayouts(PartyType.Vendor, this.vendorId).subscribe({
            next: res => {
                this.payouts.set(res.data ?? []);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    getNextPayoutDate(): Date {
        const today = new Date();
        const freq = this.config()?.payoutFrequency ?? PayoutFrequency.Daily;
        if (freq === PayoutFrequency.Weekly) {
            const day = today.getDay();
            const daysUntilMonday = day === 1 ? 7 : (8 - day) % 7;
            const d = new Date(today);
            d.setDate(d.getDate() + daysUntilMonday);
            return d;
        }
        if (freq === PayoutFrequency.Monthly) {
            return new Date(today.getFullYear(), today.getMonth() + 1, 1);
        }
        const d = new Date(today);
        d.setDate(d.getDate() + 1);
        return d;
    }

    getFrequencyLabel(): string {
        switch (this.config()?.payoutFrequency) {
            case PayoutFrequency.Daily: return 'Daily';
            case PayoutFrequency.Weekly: return 'Weekly (every Monday)';
            case PayoutFrequency.Monthly: return 'Monthly (1st of month)';
            default: return 'Daily';
        }
    }

    getPendingAmount(): number {
        return this.payouts()
            .filter(p => p.status === PayoutStatus.Pending || p.status === PayoutStatus.Processing)
            .reduce((sum, p) => sum + p.totalAmount, 0);
    }

    getStatusLabel(status: PayoutStatus): string {
        return PayoutStatus[status];
    }

    getStatusSeverity(status: PayoutStatus): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
        switch (status) {
            case PayoutStatus.Completed: return 'success';
            case PayoutStatus.Processing: return 'info';
            case PayoutStatus.Pending: return 'warn';
            case PayoutStatus.Failed: return 'danger';
            default: return 'secondary';
        }
    }

    openFrequencyDialog() {
        this.selectedFrequency = this.config()?.payoutFrequency ?? PayoutFrequency.Daily;
        this.showFrequencyDialog = true;
    }

    submitFrequencyRequest() {
        if (!this.selectedFrequency || !this.vendorId) return;
        this.submitting.set(true);
        const payload: FrequencyChangeRequestDto = {
            partyType: PartyType.Vendor,
            partyId: this.vendorId,
            requestedFrequency: this.selectedFrequency
        };
        this.payoutService.submitFrequencyChangeRequest(payload).subscribe({
            next: () => {
                this.submitting.set(false);
                this.showFrequencyDialog = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Request Submitted',
                    detail: 'Your frequency change request is pending admin approval.',
                    life: 4000
                });
            },
            error: err => {
                this.submitting.set(false);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err?.error?.message ?? 'Failed to submit request.',
                    life: 4000
                });
            }
        });
    }

    openBankDialog() {
        const cfg = this.config();
        const vendor = this.vendorDetails();
        this.bankForm.reset({
            bankName: cfg?.bankName || vendor?.bankName || '',
            accountNumber: cfg?.bankAccountNumber || vendor?.accountNumber || '',
            accountName: cfg?.accountName || vendor?.accountName || ''
        });
        this.showBankDialog = true;
    }

    submitBankDetails() {
        this.bankForm.markAllAsTouched();
        if (this.bankForm.invalid) return;
        this.submitting.set(true);
        this.vendorService.updateBankDetails(this.bankForm.value).subscribe({
            next: () => {
                this.submitting.set(false);
                this.showBankDialog = false;
                this.loadData();
                this.messageService.add({
                    severity: 'success',
                    summary: 'Saved',
                    detail: 'Bank details updated successfully.',
                    life: 4000
                });
            },
            error: err => {
                this.submitting.set(false);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err?.error?.message ?? 'Failed to update bank details.',
                    life: 4000
                });
            }
        });
    }

    isInvalid(field: string): boolean {
        const ctrl = this.bankForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }
}
