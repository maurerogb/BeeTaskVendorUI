import { MessageService } from 'primeng/api';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { AccountService } from 'src/core/services/account.service';
import { VendorService } from 'src/core/services/vendor.service';
import { DocumentItemComponent } from './document-item/document-item.component';
import { FileUploadComponent } from '@/components/fileupload/fileupload.component';
import { emailValidator } from 'src/core/validators/email.validator';
import { nameValidator } from 'src/core/validators/name.validator';
import { phoneNumberValidator, sanitizePhoneNumberInput } from 'src/core/validators/phone.validator';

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
            businessName: ['', [Validators.required, Validators.minLength(3)]],
            cuisineType: ['', [Validators.required]],
            businessPhone: ['', [Validators.required, phoneNumberValidator()]],
            restaurantBio: ['', [Validators.required, Validators.minLength(10)]],
            businessLogo: ['', Validators.required],
            businessAddress: ['', [Validators.required, Validators.minLength(5)]]
        });

        this.profileForm = this.fb.group({
            fullName: ['', [Validators.required, Validators.minLength(6), nameValidator()]],
            phoneNumber: ['', [Validators.required, phoneNumberValidator()]],
            emailAddress: ['', [Validators.required, emailValidator()]]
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
        if (form === 'profile') { this.editingProfile.set(true); this.profileForm?.enable(); }
        if (form === 'business') { this.editingBusiness.set(true); this.businessForm?.enable(); }
        if (form === 'documents') { this.editingDocuments.set(true); this.busiDocumentsForm?.enable(); }
    }

    cancelEdit(form: 'profile' | 'business' | 'documents') {
        if (form === 'profile') { this.editingProfile.set(false); this.profileForm?.disable(); }
        if (form === 'business') { this.editingBusiness.set(false); this.businessForm?.disable(); }
        if (form === 'documents') { this.editingDocuments.set(false); this.busiDocumentsForm?.disable(); }
    }

    isInvalid(form: FormGroup | null, field: string): boolean {
        const ctrl = form?.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(form: FormGroup | null, field: string, error: string): boolean {
        const ctrl = form?.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    onPhoneNumberInput(event: Event) {
        const input = event.target as HTMLInputElement;
        const digitsOnly = sanitizePhoneNumberInput(input.value);
        if (digitsOnly !== input.value) {
            this.profileForm?.get('phoneNumber')?.setValue(digitsOnly);
        }
    }

    onBusinessPhoneInput(event: Event) {
        const input = event.target as HTMLInputElement;
        const digitsOnly = sanitizePhoneNumberInput(input.value);
        if (digitsOnly !== input.value) {
            this.businessForm?.get('businessPhone')?.setValue(digitsOnly);
        }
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
                    this.vendorService.refreshVendorInfo();
                } else {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update business documents.', life: 3000 });
                }
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update business documents.', life: 3000 });
            }
        })
    }


    saveProfile() {
        this.profileForm?.markAllAsTouched();
        if (this.profileForm?.invalid) return;

        const form = this.profileForm?.value;
        const uuId = this.accountService.currentUser()?.data.uuId ?? '';
        const data = {
            uuId,
            fullName: form.fullName,
            emailAddress: form.emailAddress,
            phoneNo: form.phoneNumber
        };
        console.log('user profile', data);

        this.accountService.updateProfile(data).subscribe({
            next: (res: any) => {
                if (res.isSuccess) {
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Profile updated successfully.', life: 3000 });
                    this.cancelEdit('profile');
                    this.vendorService.refreshVendorInfo();
                } else {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: res.message ?? 'Failed to update profile.', life: 3000 });
                }
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update profile.', life: 3000 });
            }
        });
    }

    getProfileData() {
        this.accountService.getcurrentUser();
        const personalDetails = this.accountService.currentUser();
        console.log('personal ', personalDetails);

        this.profileForm?.patchValue({
            fullName: personalDetails?.data.fullName,
            phoneNumber: personalDetails?.data.phoneNumber,
            emailAddress: personalDetails?.data.emailAddress
        });
    }

    saveBusinessInfo() {
        this.businessForm?.markAllAsTouched();
        if (this.businessForm?.invalid) return;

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
                    this.vendorService.refreshVendorInfo();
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
        this.logoString.set(vendorDetails?.businessLogo ?? '');
        this.businessForm?.patchValue({
            businessName: vendorDetails?.businessName,
            cuisineType: vendorDetails?.cuisineType,
            businessPhone: vendorDetails?.phoneNumber?.substring(1),
            restaurantBio: vendorDetails?.restaurantBio,
            businessAddress: vendorDetails?.businessAddress,
            businessLogo: vendorDetails?.businessLogo,
        });
        this.cACRegistrationUrl.set(vendorDetails?.cacCertificate ?? '');
        this.foodHandlingPermitUrl.set(vendorDetails?.fhCertificate ?? '');
        this.busiDocumentsForm?.patchValue({
            isCacCertificateValified: vendorDetails?.CACComfirmationStatus,
            isFoodHandlingPermitValified: vendorDetails?.foodHandlingPermitStatus,
            isBankAccountValified: false,
            cACRegistrationUrl: vendorDetails?.cacCertificate,
            foodHandlingPermitUrl: vendorDetails?.fhCertificate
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
            this.businessForm?.get('businessLogo')?.setValue(file.files[0].name);
        }
    }
}
