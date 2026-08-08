import { ApiResponse } from './../../../../types/response';
import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { Subscription } from 'rxjs';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { TableModule } from 'primeng/table';
import { Dialog } from 'primeng/dialog';
import { Tag } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { VendorService } from 'src/core/services/vendor.service';
import { ProductService } from 'src/core/services/product.service';
import { CampaignService } from 'src/core/services/campaign.service';
import { Campaign, CampaignPerformance, CampaignStatus, CampaignUsageLog, DiscountType, EligibilityRule } from '@/types/campaign';
import { Product } from '@/types/product';

function dateRangeValidator(control: AbstractControl): ValidationErrors | null {
    const start = control.get('startDate')?.value;
    const end = control.get('endDate')?.value;
    return start && end && new Date(end) <= new Date(start)
        ? { invalidDateRange: true }
        : null;
}

@Component({
    selector: 'app-order-deal',
    imports: [ToggleSwitch, TableModule, ReactiveFormsModule, CommonModule, Dialog, Tag, ButtonModule],
    templateUrl: './order-deal.component.html',
    styleUrl: './order-deal.component.scss'
})
export class OrderDealComponent implements OnInit, OnDestroy {
    private eligibilitySub?: Subscription;
    private readonly fb = inject(FormBuilder);
    private readonly vendorService = inject(VendorService);
    private readonly productService = inject(ProductService);
    private readonly campaignService = inject(CampaignService);
    private readonly messageService = inject(MessageService);

    // UI state
    campaignDialog = false;
    usageDialog = false;
    performanceDialog = false;
    editingId: number | null = null;
    submitting = signal(false);
    loadingCampaigns = signal(false);

    // Data
    campaigns = signal<Campaign[]>([]);
    products = signal<Product[]>([]);
    selectedUsageLogs = signal<CampaignUsageLog[]>([]);
    selectedPerformance = signal<CampaignPerformance | null>(null);
    selectedCampaignName = '';

    // Enums exposed to template
    readonly DiscountType = DiscountType;
    readonly EligibilityRule = EligibilityRule;
    readonly CampaignStatus = CampaignStatus;

    readonly discountTypeOptions = [
        { label: 'Percentage (%)', value: DiscountType.Percentage },
        { label: 'Fixed Amount', value: DiscountType.FixedAmount }
    ];

    readonly eligibilityOptions = [
        { label: 'All Customers', value: EligibilityRule.None },
        { label: 'New Customers Only', value: EligibilityRule.NewCustomersOnly },
        { label: 'Minimum Purchase Amount', value: EligibilityRule.MinimumPurchaseAmount },
        { label: 'New Customers + Min. Purchase', value: EligibilityRule.NewCustomerAndMinPurchase }
    ];

    // Minimum order form
    minOrderForm: FormGroup = this.fb.group({
        minimumOrderValue: [0, [Validators.required, Validators.min(0)]]
    });

    // Campaign form
    campaignForm: FormGroup = this.fb.group({
        campaignName: ['', [Validators.required, Validators.maxLength(100)]],
        description: ['', Validators.maxLength(500)],
        startDate: [null, Validators.required],
        endDate: [null, Validators.required],
        discountType: [DiscountType.Percentage, Validators.required],
        discountValue: [null, [Validators.required, Validators.min(0.01)]],
        eligibilityRule: [EligibilityRule.None, Validators.required],
        minPurchaseAmount: [0, Validators.min(0)],
        totalUsageLimit: [null, Validators.min(1)],
        perUserUsageLimit: [null, Validators.min(1)],
        applicableProductIds: [[]]
    }, { validators: dateRangeValidator });

    showMinPurchase = signal(false);

    activeCampaignCount = computed(() =>
        this.campaigns().filter(c => c.status === CampaignStatus.Active).length
    );

    totalUsageCount = computed(() =>
        this.campaigns().reduce((sum, c) => sum + (c.currentUsageCount || 0), 0)
    );

    ngOnInit() {
        this.loadCampaigns();
        this.loadProducts();
        this.eligibilitySub = this.campaignForm.get('eligibilityRule')!.valueChanges.subscribe(rule => {
            const ctrl = this.campaignForm.get('minPurchaseAmount')!;
            // HTML select always emits strings — coerce to number before comparing
            const needsMin = +rule === EligibilityRule.MinimumPurchaseAmount
                || +rule === EligibilityRule.NewCustomerAndMinPurchase;
            this.showMinPurchase.set(needsMin);
            if (needsMin) {
                ctrl.addValidators(Validators.required);
            } else {
                ctrl.removeValidators(Validators.required);
                ctrl.reset(0, { emitEvent: false });
            }
            ctrl.updateValueAndValidity();
        });

        this.vendorService.getVendorInfo();
        const minAmount = this.vendorService.vendorinfo()[0]
        this.minOrderForm.patchValue({'minimumOrderValue' : minAmount?.minOrderValue})
    }

    loadCampaigns() {
        this.loadingCampaigns.set(true);
        this.campaignService.getCampaigns().subscribe({
            next: (res: any) => {
                this.loadingCampaigns.set(false);
                if (res.responseCode == 0) this.campaigns.set(res.data ?? []);
            },
            error: () => this.loadingCampaigns.set(false)
        });
    }

    loadProducts() {
        this.productService.getProduct().subscribe({
            next: (res: any) => {
                if (res.isSuccess) this.products.set(res.data ?? []);
            }
        });
    }

    openCreate() {
        this.editingId = null;
        this.campaignForm.reset({
            discountType: DiscountType.Percentage,
            eligibilityRule: EligibilityRule.None,
            applicableProductIds: []
        });
        this.showMinPurchase.set(false);
        this.campaignDialog = true;
    }

    openEdit(campaign: Campaign) {
        this.editingId = campaign.id;
        this.campaignForm.patchValue({
            campaignName: campaign.campaignName,
            description: campaign.description,
            startDate: campaign.startDate ? campaign.startDate.substring(0, 10) : null,
            endDate: campaign.endDate ? campaign.endDate.substring(0, 10) : null,
            discountType: campaign.discountType,
            discountValue: campaign.discountValue,
            eligibilityRule: campaign.eligibilityRule,
            minPurchaseAmount: campaign.minPurchaseAmount,
            totalUsageLimit: campaign.totalUsageLimit,
            perUserUsageLimit: campaign.perUserUsageLimit,
            applicableProductIds: campaign.applicableProductIds ?? []
        });
        const rule = campaign.eligibilityRule;
        this.showMinPurchase.set(
            rule === EligibilityRule.MinimumPurchaseAmount || rule === EligibilityRule.NewCustomerAndMinPurchase
        );
        this.campaignDialog = true;
    }

    saveCampaign() {
        this.campaignForm.markAllAsTouched();
        if (this.campaignForm.invalid) return;
        console.log();

        const val = this.campaignForm.value;
        console.log(val.eligibilityRule);
        const needsMinPurchase = +val.eligibilityRule === EligibilityRule.MinimumPurchaseAmount
            || +val.eligibilityRule === EligibilityRule.NewCustomerAndMinPurchase;

        const payload: Partial<Campaign> = {
            campaignName: val.campaignName,
            description: val.description,
            startDate: val.startDate,
            endDate: val.endDate,
            discountType: +val.discountType,
            discountValue: val.discountValue,
            eligibilityRule: +val.eligibilityRule,
            minPurchaseAmount: needsMinPurchase ? val.minPurchaseAmount : 0,
            totalUsageLimit: val.totalUsageLimit || 0,
            perUserUsageLimit: val.perUserUsageLimit || 0,
            applicableProductIds: val.applicableProductIds ?? []
        };

        this.submitting.set(true);
        const request = this.editingId
            ? this.campaignService.updateCampaign(this.editingId, payload)
            : this.campaignService.createCampaign(payload);

        request.subscribe({
            next: () => {
                this.submitting.set(false);
                this.campaignDialog = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: this.editingId ? 'Campaign updated.' : 'Campaign created as Draft.',
                    life: 3000
                });
                this.loadCampaigns();
            },
            error: () => {
                this.submitting.set(false);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save campaign.', life: 3000 });
            }
        });
    }

    activate(campaign: Campaign) {
        this.campaignService.activateCampaign(campaign.id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Activated', detail: `"${campaign.campaignName}" is now active.`, life: 3000 });
                this.loadCampaigns();
            },
            error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not activate campaign.', life: 3000 })
        });
    }

    deactivate(campaign: Campaign) {
        this.campaignService.deactivateCampaign(campaign.id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'warn', summary: 'Paused', detail: `"${campaign.campaignName}" has been paused.`, life: 3000 });
                this.loadCampaigns();
            },
            error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not deactivate campaign.', life: 3000 })
        });
    }

    deleteCampaign(campaign: Campaign) {
        this.campaignService.deleteCampaign(campaign.id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Campaign removed.', life: 3000 });
                this.campaigns.update(list => list.filter(c => c.id !== campaign.id));
            },
            error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not delete campaign.', life: 3000 })
        });
    }

    viewUsageLogs(campaign: Campaign) {
        this.selectedCampaignName = campaign.campaignName;
        this.campaignService.getCampaignUsageLogs(campaign.id).subscribe({
            next: (res: any) => {
                if (res.responseCode == 0) {
                    this.selectedUsageLogs.set(res.data ?? []);
                    this.usageDialog = true;
                }
            }
        });
    }

    viewPerformance(campaign: Campaign) {
        this.selectedCampaignName = campaign.campaignName;
        this.campaignService.getCampaignPerformance(campaign.id).subscribe({
            next: (res: any) => {
                if (res.responseCode == 0) {
                    this.selectedPerformance.set(res.data);
                    this.performanceDialog = true;
                }
            }
        });
    }

    saveMinOrder() {
        if (this.minOrderForm.invalid) return;
        const data = this.minOrderForm.value
        console.log(data);

        this.vendorService.updateMinOrderAmount(data.minimumOrderValue).subscribe({
            next: res=> {
            console.log(res);
            }
        })



        this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'Minimum order value updated.', life: 3000 });
    }

    isInvalid(field: string): boolean {
        const ctrl = this.campaignForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.campaignForm.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    hasFormError(error: string): boolean {
        return !!(this.campaignForm.hasError(error) && this.campaignForm.get('endDate')?.touched);
    }

    getStatusSeverity(status: CampaignStatus): 'success' | 'warn' | 'danger' | 'secondary' {
        switch (status) {
            case CampaignStatus.Active: return 'success';
            case CampaignStatus.Paused: return 'warn';
            case CampaignStatus.Expired:
            case CampaignStatus.Cancelled: return 'danger';
            default: return 'secondary';
        }
    }

    getStatusLabel(status: CampaignStatus): string {
        return CampaignStatus[status] ?? 'Draft';
    }

    getDiscountLabel(campaign: Campaign): string {
        return campaign.discountType === DiscountType.Percentage
            ? `${campaign.discountValue}%`
            : `#${campaign.discountValue} off`;
    }

    canActivate(campaign: Campaign): boolean {
        return campaign.status === CampaignStatus.Draft || campaign.status === CampaignStatus.Paused;
    }

    canDeactivate(campaign: Campaign): boolean {
        return campaign.status === CampaignStatus.Active;
    }

    isProductSelected(productId: number): boolean {
        const ids: number[] = this.campaignForm.get('applicableProductIds')?.value ?? [];
        return ids.includes(productId);
    }

    toggleProduct(productId: number) {
        const ctrl = this.campaignForm.get('applicableProductIds');
        const ids: number[] = [...(ctrl?.value ?? [])];
        const idx = ids.indexOf(productId);
        if (idx === -1) ids.push(productId);
        else ids.splice(idx, 1);
        ctrl?.setValue(ids);
    }

    ngOnDestroy() {
        this.eligibilitySub?.unsubscribe();
    }
}
