
export interface Order {
    id: number
    orderCode: number
    vendorId: number
    customerId: number
    isActive: boolean
    totalAmount: number
    status: number
    paymentType: number
    items: OrderItem[]
}

export interface OrderItem {
    productId: number
    totalPrice: number
    quantity: number
    unitPrice: number
}


export interface OrderItems {
    itemName: string;
    quantity: number;
    price: number;
    businessName: string;
    businessAddress: string;
    prepTime: string;
}

export interface Orders {
    orderId: string;
    orderTime: string;
    customerName: string;
    riderName: string;
    item: OrderItem;
    status: string;
    totalAmount?: number;
    paymentStatus?: string;
}

export interface CustomerOrder {
    id: number
    orderCode: number
    vendorId: number
    customerId: number
    vendor: any
    customer: any
    riderName: string
    riderId: number
    deliveryAddress: string
    orderNote: string
    isActive: boolean
    createdOn: string
    updatedOn: string
    totalCount: number
    totalAmount: number
    status: number
    paymentType: number
    items: Item[]
}

export interface Item {
    id: number
    orderId: number
    orderCode: number
    productId: number
    totalPrice: number
    quantity: number
    unitPrice: number
    productName: any
}

export enum OrderStatus {
    Pending = 0,
    Confirmed = 1,
    Processing = 2,
    Rider_Assigned = 3,
    Dispatch = 4,
    In_Transit = 5,
    Delivered = 6
}

export interface DailyMetric {
    today: number;
    yesterday: number;
    changePercentage: number;
}

export interface VendorDailySummary {
    vendorId: number;
    orders: DailyMetric;
    revenue: DailyMetric;
    completedDeliveries: DailyMetric;
}
