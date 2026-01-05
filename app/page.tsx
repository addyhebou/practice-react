'use client';

import { useEffect, useState } from 'react';
import { formatTime, MOCK_ORDERS } from './constants';

/**
 * 
 * @returns /**
 * Your Challenge: DoorDash Order Status Tracker
Time Limit: 45 minutes
Scenario: Build a real-time order tracking interface showing order progress from placement to delivery.

Requirements:
Core Features (Must Complete):

Order Display

Fetch order from API  ✅15min
Show: order number, restaurant name, items list, subtotal, tax, delivery fee, total ✅15min
Show order timestamp (when placed)   ✅15min


Status Timeline

4 stages: "Order Placed" → "Preparing" → "Out for Delivery" → "Delivered"// //✅34min
Visual progress bar showing current stage// //✅34min
Highlight completed stages (green)/ //✅34min
Show current stage (blue, pulsing) //✅34min
Show pending stages (gray)//  //✅34min
Display stage names under progress bar // //✅34min


Status Controls

"Advance Status" button to simulate order progression //✅21min
Button disabled when order is "Delivered"// //✅23min
Each click moves to next stage// //✅21min


Estimated Time

Show ETA for delivery (e.g., "Estimated delivery: 6:45 PM") // //✅25min
Calculate ETA: current time + (remaining stages × 10 minutes)/// //✅25min
Update ETA when status advances// / //✅25min


Driver Info (when "Out for Delivery")

Only show when status = "Out for Delivery" //  //✅27min
Display: driver name, vehicle type, rating// //✅27min
Show "Driver on the way!" message// //✅27min



Shwo next order //✅35min




API to Use:
Mock Order API:
https://api.jsonplaceholder.typicode.com/posts/1

  {
    orderId: 'DD-1001',
    restaurant: 'Chipotle Mexican Grill',
    items: [
      { name: 'Burrito Bowl', price: 12.99, quantity: 1 },
      { name: 'Chips & Guac', price: 4.5, quantity: 1 },
    ],
    subtotal: 17.49,
    tax: 1.4,
    deliveryFee: 2.99,
    total: 21.88,
    placedAt: 1767482880000,
    status: 3,
    driver: { name: 'Sarah Johnson', vehicle: 'Honda Civic', rating: 4.9 },
  },



## Expected UI:
```
┌─────────────────────────────────────────────┐
│  ORDER #1                                    │
│  Chipotle Mexican Grill                      │
│  Placed at: 5:35 PM                          │
├─────────────────────────────────────────────┤
│  ORDER STATUS                                │
│                                              │
│  ●━━━━●━━━━●━━━━●                           │
│  ✓     ✓     🔵    ○                        │
│  Placed Preparing Out  Delivered             │
│                  for                         │
│                Delivery                      │
│                                              │
│  🚗 Driver on the way!                       │
│  Sarah Johnson • Honda Civic • ⭐ 4.9       │
│                                              │
│  Estimated delivery: 6:05 PM                 │
│                                              │
│  [Advance Status]                            │
├─────────────────────────────────────────────┤
│  ORDER ITEMS                                 │
│  1x Burrito Bowl           $12.99            │
│  1x Chips & Guac            $4.50            │
│  ─────────────────────────────────           │
│  Subtotal:                 $17.49            │
│  Tax:                       $1.40            │
│  Delivery Fee:              $2.99            │
│  ─────────────────────────────────           │
│  TOTAL:                    $21.88            │
└─────────────────────────────────────────────┘
```

---

## Technical Requirements:

### **Status Stage Indices:**
```
0 = "Order Placed"
1 = "Preparing"  
2 = "Out for Delivery"
3 = "Delivered"
```

### **Progress Bar Logic:**
```
For each stage (0-3):
  - If stage < currentStatus: completed (green)
  - If stage === currentStatus: active (blue, pulsing)
  - If stage > currentStatus: pending (gray)
```

### **ETA Calculation:**
```
remainingStages = 3 - currentStatus
minutesRemaining = remainingStages * 10
etaTime = currentTime + (minutesRemaining * 60 * 1000)
```

### **Driver Info Display:**
```
Only show driver section when currentStatus === 2 (Out for Delivery)


 {
    orderId: 'DD-1009',
    restaurant: 'Five Guys',
    items: [
      { name: 'Bacon Cheeseburger', price: 12.19, quantity: 1 },
      { name: 'Little Fries', price: 5.39, quantity: 1 },
    ],
    subtotal: 17.58,
    tax: 1.41,
    deliveryFee: 3.99,
    total: 22.98,
    placedAt: Date.now() - 150000,
    status: 0,
    driver: null,
  },
 */

enum OrderStatus {
  OrderPlaced = 0,
  Preparing = 1,
  OutForDelivery = 2,
  Delivered = 3,
}
interface Item {
  name: string;
  price: number;
  quantity: number;
}

interface Driver {
  name: string;
  vehicle: string;
  rating: number;
}

interface Order {
  orderId: string;
  restaurant: string;
  items: Item[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  placedAt: number;
  status: OrderStatus;
  driver: Driver;
}

const getOrders = async () => {
  const response = await fetch('api');
  if (!response.ok) throw new Error();
  return response.json();
};

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentOrderIndex, setCurrentOrderIndex] = useState(0);

  const handleAdvanceStatus = () => {
    setOrders(
      orders.map((order, id) => {
        if (id !== currentOrderIndex) return order;
        return { ...order, status: order.status + 1 };
      })
    );
  };

  const handleShowNextOrder = () => {
    currentOrderIndex < orders.length - 1 && setCurrentOrderIndex((i) => i + 1);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // const orders = await getOrders();
        setOrders(
          (MOCK_ORDERS as Order[]).map((order) => {
            return { ...order, status: OrderStatus.OrderPlaced };
          })
        );
      } catch (error) {
        console.error(error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading...</p>;
  if (orders.length === 0) return <p>No orders returned...</p>;

  const currentOrder = orders[currentOrderIndex];
  const statusMessages = [
    'Placed',
    'Preparing',
    'Out for Delivery',
    'Delivered',
  ];

  const statusMessage = statusMessages[currentOrder.status];

  const statusButtonDisabled = currentOrder.status === OrderStatus.Delivered;

  const remainingStages = 3 - currentOrder.status;
  const minutesRemaining = remainingStages * 10;
  const estimatedDeliveryTime =
    currentOrder.placedAt + minutesRemaining * 60 * 1000;

  const showDriverInformation =
    currentOrder.status === OrderStatus.OutForDelivery;

  const getColor = (id: number) => {
    if (currentOrder.status === id) return 'blue';
    if (currentOrder.status > id) return 'green';
    return 'grey';
  };

  const showNextOrderButton = currentOrder.status === OrderStatus.Delivered;

  return (
    <div>
      <h1>ORDER #{currentOrderIndex}</h1>
      <p>{currentOrder.restaurant}</p>
      <p>Placed at: {formatTime(currentOrder.placedAt)}</p>
      <p>______________________</p>
      <p>ORDER STATUS</p>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: '10px',
        }}
      >
        {statusMessages.map((message, id) => {
          return (
            <div>
              <div
                style={{
                  background: getColor(id),
                  border: '2px solid white',
                  height: '10px',
                }}
              />
              <p>{message}</p>
            </div>
          );
        })}
      </div>
      <p>{statusMessage}</p>
      {currentOrder.driver && showDriverInformation && (
        <div>
          <p>🚗 Driver on the way! </p>
          <p>
            {currentOrder.driver.name} • {currentOrder.driver.vehicle} • ⭐{' '}
            {currentOrder.driver.rating}
          </p>
        </div>
      )}
      <p>Estimated delivery: {formatTime(estimatedDeliveryTime)}</p>
      <button onClick={handleAdvanceStatus} disabled={statusButtonDisabled}>
        Advance Status
      </button>
      <p>ORDER ITEMS</p>
      <ul>
        {currentOrder.items.map((item) => {
          return (
            <div style={{ display: 'flex', flexDirection: 'row', gap: '10px' }}>
              <p>
                {item.quantity}x {item.name}
              </p>
              <p>${item.price.toFixed(2)}</p>
            </div>
          );
        })}
      </ul>
      <p>______________________</p>
      <p>Subtotal: ${currentOrder.subtotal.toFixed(2)}</p>
      <p>Tax: ${currentOrder.tax.toFixed(2)}</p>
      <p>Delivery Fee: ${currentOrder.deliveryFee.toFixed(2)}</p>
      <p>______________________</p>
      <p>TOTAL: ${currentOrder.total.toFixed(2)}</p>
      {showNextOrderButton && (
        <button onClick={handleShowNextOrder}>NEXT ORDER</button>
      )}
    </div>
  );
}
