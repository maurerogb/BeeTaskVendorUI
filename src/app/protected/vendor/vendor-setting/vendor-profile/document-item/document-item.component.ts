import { Component, computed, input, output, signal } from '@angular/core';

export enum DocStatus {
    Pending = 0,
    Confirmed = 1,
    Invalid = 2
}

@Component({
    selector: 'vendor-document-item',
    imports: [],
    templateUrl: './document-item.component.html',
})
export class DocumentItemComponent {
    label = input.required<string>();
    fileUrl = input<string>('', { alias: 'fileurl' });
    noFileText = input<string>('No file uploaded', { alias: 'nofiletext' });
    uploadInputId = input<string>('', { alias: 'uploadinputid' });
    showUpload = input<boolean>(true, { alias: 'showupload' });
    docStatus = input<DocStatus>(DocStatus.Pending, { alias: 'docstatus' });
    fileChange = output<Event>({ alias: 'filechange' });

    selectedFileName = signal<string>('');

    statusLabel = computed(() => {
        switch (this.docStatus()) {
            case DocStatus.Confirmed: return 'Confirmed';
            case DocStatus.Invalid:   return 'Invalid';
            default:                  return 'Pending';
        }
    });

    statusClass = computed(() => {
        switch (this.docStatus()) {
            case DocStatus.Confirmed: return 'bg-green-100 text-green-700';
            case DocStatus.Invalid:   return 'bg-red-100 text-red-700';
            default:                  return 'bg-yellow-100 text-yellow-700';
        }
    });

    showViewLink = computed(() => !!this.fileUrl() && !this.selectedFileName());

    openFile() {
        window.open(this.fileUrl(), '_blank', 'noopener,noreferrer');
    }

    onFileChange(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        this.selectedFileName.set(file?.name ?? '');
        this.fileChange.emit(event);
    }
}
