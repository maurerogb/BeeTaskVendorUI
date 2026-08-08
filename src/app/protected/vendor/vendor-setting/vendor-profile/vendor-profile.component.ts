import { MessageService } from 'primeng/api';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { AccountService } from 'src/core/services/account.service';
import { VendorService } from 'src/core/services/vendor.service';
import { DocumentItemComponent } from './document-item/document-item.component';
import { FileUploadComponent } from '@/components/fileupload/fileupload.component';

@Component({
    selector: 'app-vendor-profile',
    imports: [ɵInternalFormsSharedModule, ReactiveFormsModule, DocumentItemComponent, FileUploadComponent],

    templateUrl: './vendor-profile.component.html',
    styleUrl: './vendor-profile.component.scss'
})
export class VendorProfileComponent implements OnInit {

    businessForm: FormGroup | null;
    profileForm: FormGroup | null;
    busiDocumentsForm: FormGroup | null;
    vendorService = inject(VendorService)
    accountService = inject(AccountService)
    messageService = inject(MessageService)
    logoString = signal<string>('');
    cACRegistrationUrl = signal<string>('');
    foodHandlingPermitUrl = signal<string>('');

    editingProfile = signal(false);
    editingBusiness = signal(false);
    editingDocuments = signal(false);

    foodHandlingPermit: File | null = null;
    caCertificate: File | null = null;
    displayPicture: File | null = null;

    constructor(private fb: FormBuilder) {
        this.businessForm = this.fb.group({
            businessName: ['', Validators.required],
            cuisineType: ['', [Validators.required]],
            businessPhone: ['', Validators.required],
            restaurantBio: ['', Validators.required],
            businessLogo: ['', Validators.required],
            businessAddress: ['', Validators.required]
        });

        this.profileForm = this.fb.group({
            fullName: ['', Validators.required],
            phoneNumber: ['', [Validators.required]],
            emailAddress: ['', Validators.required]
        });
        this.busiDocumentsForm = this.fb.group({
            isCacCertificateValified: [false, Validators.required],
            isFoodHandlingPermitValified: [false, Validators.required],
            isBankAccountValified: [false, Validators.required],
            cACRegistrationUrl: ['', Validators.required],
            foodHandlingPermitUrl: ['', Validators.required]
        });
    }
    ngOnInit(): void {
        this.getProfileData();
        this.getBusinessData();
        this.profileForm?.disable();
        this.businessForm?.disable();
        this.busiDocumentsForm?.disable();
    }

    enableEdit(form: 'profile' | 'business' | 'documents') {
        if (form === 'profile')   { this.editingProfile.set(true);   this.profileForm?.enable(); }
        if (form === 'business')  { this.editingBusiness.set(true);  this.businessForm?.enable(); }
        if (form === 'documents') { this.editingDocuments.set(true);  this.busiDocumentsForm?.enable(); }
    }

    cancelEdit(form: 'profile' | 'business' | 'documents') {
        if (form === 'profile')   { this.editingProfile.set(false);   this.profileForm?.disable(); }
        if (form === 'business')  { this.editingBusiness.set(false);  this.businessForm?.disable(); }
        if (form === 'documents') { this.editingDocuments.set(false);  this.busiDocumentsForm?.disable(); }
    }

    updateBusiness() {
        console.log('uploading business documents');

        const busData = new FormData();
        if (this.caCertificate) {
            busData.append('CACertificate', this.caCertificate);
        }
        if (this.foodHandlingPermit) {
            busData.append('FHPermit', this.foodHandlingPermit);
        }
        this.vendorService.updateBusinessDoc(busData).subscribe({
            next: (res) => {
                if (res.responseCode === 0) {
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Business documents updated successfully.', life: 3000 });
                    this.cancelEdit('documents');
                } else {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update business documents.', life: 3000 });
                }
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update business documents.', life: 3000 });
            }
        })
    }
    getProfileData() {
        this.accountService.getcurrentUser();
        const personalDetails = this.accountService.currentUser();
        console.log(personalDetails);

        this.profileForm?.patchValue({
            fullName: personalDetails?.data.fullName,
            phoneNumber: personalDetails?.data.phoneNumber.substring(3),
            emailAddress: personalDetails?.data.email
        });
    }

    saveBusinessInfo() {
        const form = this.businessForm?.value;
        console.log('form', form);
        const businessData = new FormData();
        businessData.append('businessName', form.businessName);
        businessData.append('cuisineType', form.cuisineType);
        businessData.append('phoneNumber', '+234' + form.businessPhone);
        businessData.append('restaurantBio', form.restaurantBio);
        businessData.append('businessAddress', form.businessAddress);
        if (this.displayPicture) {
            businessData.append('businessLogo', this.displayPicture);
        }

        this.vendorService.updateBusinessInfo(businessData).subscribe({
            next: (res) => {
                if (res.responseCode === 0) {
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Restaurant info updated successfully.', life: 3000 });
                    this.cancelEdit('business');
                } else {
                    console.log(res.description);
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update restaurant info.', life: 3000 });
                }
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update restaurant info.', life: 3000 });
            }
        });

    }

    getBusinessData() {
        this.vendorService.getVendorInfo();
        const vendorDetails = this.vendorService.vendorinfo();
        console.log('vendorDetails', vendorDetails);
        this.logoString.set(vendorDetails[0]?.businessLogo);
        this.businessForm?.patchValue({
            businessName: vendorDetails[0]?.businessName,
            cuisineType: vendorDetails[0]?.cuisineType,
            businessPhone: vendorDetails[0]?.phoneNumber.substring(1),
            restaurantBio: vendorDetails[0]?.restaurantBio,
            businessAddress: vendorDetails[0]?.businessAddress,
        });
        this.cACRegistrationUrl.set(vendorDetails[0]?.cacCertificate);
        this.foodHandlingPermitUrl.set(vendorDetails[0]?.cacCertificate);
        this.busiDocumentsForm?.patchValue({
            isCacCertificateValified: vendorDetails[0]?.CACComfirmationStatus,
            isFoodHandlingPermitValified: vendorDetails[0]?.foodHandlingPermitStatus,
            isBankAccountValified: false,
            cACRegistrationUrl: vendorDetails[0]?.cacCertificate,
            foodHandlingPermitUrl: vendorDetails[0]?.fhCertificate
        });
    }

    uploadCertificate(event: Event) {
        const file = event.target as HTMLInputElement;
        console.log('file', file.name);
        if (file.files && file.files.length > 0) {
            this.caCertificate = file.files[0];
        }
    }
    uploadFoodHandling(event: Event) {
        const file = event.target as HTMLInputElement;
        console.log('file', file.name);
        if (file.files && file.files.length > 0) {
            this.foodHandlingPermit = file.files[0];
        }
    }

    uploadPicture(event: Event) {
        const file = event.target as HTMLInputElement;
        console.log('file', file.name);
        if (file.files && file.files.length > 0) {
            this.displayPicture = file.files[0];
        }
    }
}
