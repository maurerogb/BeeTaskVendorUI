import { Injectable, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { HttpTransportType } from '@microsoft/signalr';

@Injectable({
    providedIn: 'root'
})
export class SignalRService {
    private connection: signalR.HubConnection | null = null;

    newOrder = signal<any>(null);
    unreadCount = signal<number>(0);
    connectionState = signal<'disconnected' | 'connecting' | 'connected'>('disconnected');

    private getToken(): string {
        const user = localStorage.getItem('user');
        if (user) return JSON.parse(user).token ?? '';
        const signup = localStorage.getItem('signup-details');
        if (signup) return JSON.parse(signup).token ?? '';
        return '';
    }

    startConnection(): Promise<void> {
        if (this.connection) return Promise.resolve();

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(
               // 'https://btlgatewayservice.azurewebsites.net/hubs/orders'
                'https://api.beetaskerrandlogistics.com/hubs/orders'
                , {
                withCredentials:true,
                transport: HttpTransportType.LongPolling,
                accessTokenFactory: () => this.getToken()
            })
            .withAutomaticReconnect()
            .build();

        this.connection.on('NewOrderReceived', (data) => {
            this.newOrder.set(data);
            this.unreadCount.update(count => count + 1);
        });

        this.connectionState.set('connecting');
        return this.connection.start()
            .then(() => this.connectionState.set('connected'))
            .catch((err) => {
                console.error('SignalR connection error:', err);
                this.connectionState.set('disconnected');
            });
    }

    joinVendorGroup(vendorId: number) {
        this.connection?.invoke('JoinVendorGroup', vendorId)
            .catch(err => console.error('JoinVendorGroup error:', err));
    }

    joinRiderGroup(riderId: string) {
        this.connection?.invoke('JoinRider', riderId)
            .catch(err => console.error('JoinRider error:', err));
    }

    joinCustomerGroup(customerId: string) {
        this.connection?.invoke('JoinCustomer', customerId)
            .catch(err => console.error('JoinCustomer error:', err));
    }

    clearUnread() {
        this.unreadCount.set(0);
    }

    stopConnection() {
        this.connection?.stop()
            .then(() => {
                this.connection = null;
                this.connectionState.set('disconnected');
            });
    }
}
