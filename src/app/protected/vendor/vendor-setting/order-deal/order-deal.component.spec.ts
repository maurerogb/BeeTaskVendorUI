import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';

import { OrderDealComponent } from './order-deal.component';

describe('OrderDealComponent', () => {
  let component: OrderDealComponent;
  let fixture: ComponentFixture<OrderDealComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([]), MessageService],
      imports: [OrderDealComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderDealComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
