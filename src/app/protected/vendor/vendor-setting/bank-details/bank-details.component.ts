import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { VendorService } from 'src/core/services/vendor.service';
import { Bank } from '@/types/user';

@Component({
    selector: 'app-bank-details',
    imports: [ReactiveFormsModule],
    templateUrl: './bank-details.component.html',
    styleUrl: './bank-details.component.scss'
})
export class BankDetailsComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly vendorService = inject(VendorService);
    private readonly messageService = inject(MessageService);

    editing = signal(false);
    submitting = signal(false);
    banks = signal<Bank[]>([]);

    bankForm: FormGroup = this.fb.group({
        bankName: ['', Validators.required],
        accountNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
        accountName: ['', Validators.required]
    });

    ngOnInit(): void {
        this.bankForm.disable();
        this.loadBanks();
        this.loadBankDetails();
    }

    loadBanks() {
        this.vendorService.getBanks().subscribe({
            next: (resp) => {
                if (resp.responseCode === 0) this.banks.set(resp.data ?? []);
            }
        });
    }

    loadBankDetails() {
        this.vendorService.getVendorInfo();
        const vendor = this.vendorService.vendorinfo();
        console.log('vendor', vendor);

        this.bankForm.patchValue({
            bankName: vendor?.bankName ?? '',
            accountNumber: vendor?.accountNumber ?? '',
            accountName: vendor?.accountName ?? ''
        });

        console.log(this.bankForm.value);

    }

    enableEdit() {
        this.editing.set(true);
        this.bankForm.enable();
    }

    cancelEdit() {
        this.editing.set(false);
        this.bankForm.disable();
        this.loadBankDetails();
    }

    isInvalid(field: string): boolean {
        const ctrl = this.bankForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.bankForm.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    onSubmit() {
        this.bankForm.markAllAsTouched();
        if (this.bankForm.invalid) return;

        this.submitting.set(true);
        this.vendorService.updateBankDetails(this.bankForm.value).subscribe({
            next: () => {
                this.submitting.set(false);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Saved',
                    detail: 'Bank details updated successfully.',
                    life: 4000
                });
                this.editing.set(false);
                this.bankForm.disable();
                this.vendorService.refreshVendorInfo().subscribe();
            },
            error: (err) => {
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
}
