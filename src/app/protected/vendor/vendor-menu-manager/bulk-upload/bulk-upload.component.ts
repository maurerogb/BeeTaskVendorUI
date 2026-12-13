import { Component, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Button } from 'primeng/button';
import { BulkUploadResult, Categories, MenuType } from '@/types/product';
import { ProductService } from 'src/core/services/product.service';

const MAX_FILE_BYTES = 10_000_000;
const TEMPLATE_HEADERS = ['ProductName', 'Description', 'ProductCode', 'SUK', 'CategoryId', 'MenuTypeId', 'Price', 'Quantity', 'Instock', 'IsActive'];

@Component({
    selector: 'app-bulk-upload',
    imports: [CommonModule, Button],
    templateUrl: './bulk-upload.component.html'
})
export class BulkUploadComponent {
    private readonly productService = inject(ProductService);

    categories = input.required<Categories[]>();
    menuTypes = input.required<MenuType[]>();
    uploaded = output<void>();

    file = signal<File | null>(null);
    fileError = signal('');
    uploading = signal(false);
    result = signal<BulkUploadResult | null>(null);
    serverMessage = signal('');
    serverFailed = signal(false);
    showIds = signal(false);

    fileName = computed(() => this.file()?.name ?? '');

    onFileSelected(evt: Event) {
        const input = evt.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        this.clearResult();
        this.file.set(null);
        this.fileError.set('');
        if (!file) return;

        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!ext || !['csv', 'xlsx', 'xls'].includes(ext)) {
            this.fileError.set('Unsupported file type. Please choose a .csv, .xlsx or .xls file.');
            return;
        }
        if (file.size > MAX_FILE_BYTES) {
            this.fileError.set('File is too large. The limit is 10 MB.');
            return;
        }
        this.file.set(file);
    }

    upload() {
        const file = this.file();
        if (!file || this.uploading()) return;
        this.uploading.set(true);
        this.clearResult();

        this.productService.bulkUploadProducts(file).subscribe({
            next: res => this.handleResponse(res.description, res.data, res.responseCode !== 0),
            error: err => {
                const body = err?.error;
                this.handleResponse(body?.description ?? 'Upload failed. Please try again.', body?.data, true);
            }
        });
    }

    downloadTemplate() {
        const category = this.categories()[0]?.id ?? 1;
        const menuType = this.menuTypes()[0]?.id ?? 1;
        const sample = ['Jollof Rice & Chicken', 'Smoky party jollof with grilled chicken', '', '', category, menuType, 3500, 20, 'yes', 'yes'];
        const cell = (v: unknown) => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
        const csv = [TEMPLATE_HEADERS, sample].map(r => r.map(cell).join(',')).join('\r\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'menu-items-template.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    private handleResponse(message: string, data: BulkUploadResult | undefined | null, failed: boolean) {
        this.uploading.set(false);
        this.serverMessage.set(message);
        this.serverFailed.set(failed);
        this.result.set(data ?? null);
        if (data && data.inserted > 0) {
            this.file.set(null);
            this.uploaded.emit();
        }
    }

    private clearResult() {
        this.result.set(null);
        this.serverMessage.set('');
        this.serverFailed.set(false);
    }
}
