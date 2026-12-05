import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RatingModule } from 'primeng/rating';
import { FormsModule } from '@angular/forms';
import { RatingRecord, VendorRatingsResponse, ParticipantType } from '@/types/rating';
import { RatingService } from 'src/core/services/rating.service';
import { AccountService } from 'src/core/services/account.service';

const PARTICIPANT_LABEL: Record<ParticipantType, string> = {
    [ParticipantType.Customer]: 'Customer',
    [ParticipantType.Vendor]: 'Vendor',
    [ParticipantType.Rider]: 'Rider'
};

@Component({
    selector: 'app-vendor-rating',
    imports: [CommonModule, RatingModule, FormsModule],
    templateUrl: './vendor-rating.component.html',
    styleUrl: './vendor-rating.component.scss'
})
export class VendorRatingComponent implements OnInit {
    ratingService = inject(RatingService);
    accountService = inject(AccountService);

    readonly participantOptions = [
        { label: 'Customers', value: ParticipantType.Customer },
        { label: 'Riders', value: ParticipantType.Rider }
    ];

    ratingsData = signal<VendorRatingsResponse | null>(null);
    activeFilter = signal<ParticipantType>(ParticipantType.Customer);

    ratingsReceived = computed(() => this.ratingsData()?.ratings ?? []);

    activeRatings = computed(() => {
        const label = PARTICIPANT_LABEL[this.activeFilter()];
        return this.ratingsReceived().filter(r => r.raterType === label);
    });

    activeFilterLabel = computed(() =>
        this.participantOptions.find(o => o.value === this.activeFilter())?.label ?? ''
    );

    overallAverage = computed(() => this.ratingsData()?.averageScore ?? 0);

    ratingBreakdown = computed(() => {
        const list = this.activeRatings();
        const total = list.length || 1;
        return [5, 4, 3, 2, 1].map(star => ({
            star,
            count: list.filter(r => Math.round(r.score) === star).length,
            percent: (list.filter(r => Math.round(r.score) === star).length / total) * 100
        }));
    });

    ngOnInit() {
        this.accountService.getcurrentUser();
        const user = this.accountService.currentUser();
        if (user?.userId) {
            this.ratingService.getRatingsReceivedByVendor(this.participantOptions[0].value).subscribe({
                next: res => this.ratingsData.set(res.data ?? null)
            });
        }
    }

    setFilter(value: number) {
        this.activeFilter.set(value as ParticipantType);

        this.ratingService.getRatingsReceivedByVendor(value).subscribe({
            next: res => this.ratingsData.set(res.data ?? null)
        });
    }

    countFor(type: ParticipantType): number {
        const label = PARTICIPANT_LABEL[type];
        return this.ratingsReceived().filter(r => r.raterType === label).length;
    }

    starsArray(rating: number): number[] {
        return Array.from({ length: 5 }, (_, i) => i + 1);
    }
}
