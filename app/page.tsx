'use client';

import { useEffect, useState } from 'react';
import { formatTime, MOCK_ORDERS } from './constants';
/**
 * Your Challenge: DoorDash Order Status Tracker
Time Limit: 45 minutes
Scenario: Build a real-time order tracking interface showing order progress from placement to delivery.

Requirements:
Core Features (Must Complete):

Order Display

Fetch order from API // ✅11 min
Show: order number, restaurant name, items list, subtotal, tax, delivery fee, total  // ✅27 min
Show order timestamp (when placed)  // ✅27 min


Status Timeline

4 stages: "Order Placed" → "Preparing" → "Out for Delivery" → "Delivered"// ✅43 min
Visual progress bar showing current stage// ✅43 min
Highlight completed stages (green)// ✅43 min
Show current stage (blue, pulsing)// ✅43 min
Show pending stages (gray)// ✅43 min
Display stage names under progress bar // ✅43 min


Status Controls

"Advance Status" button to simulate order progression // ✅33 min
Button disabled when order is "Delivered"// ✅33 min
Each click moves to next stage// ✅33 min


Estimated Time

Show ETA for delivery (e.g., "Estimated delivery: 6:45 PM") // ✅36 min
Calculate ETA: current time + (remaining stages × 10 minutes)// ✅36 min
Update ETA when status advances// ✅36 min


Driver Info (when "Out for Delivery")

Only show when status = "Out for Delivery" // ✅38 min
Display: driver name, vehicle type, rating// ✅38 min
Show "Driver on the way!" message// ✅38 min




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
 */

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

enum OrderStatus {
  Placed = 0,
  Preparing = 1,
  OutForDelivery = 2,
  Delivered = 3,
}
interface Order {
  orderId: string;
  restaurant: string;
  items: Item[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  placedAt: number; // timestamp
  status: OrderStatus;
  driver: Driver | null;
}

const getOrder = async () => {
  const response = await fetch('https://jsonplaceholder.typicode.com/posts');
  if (!response.ok) throw new Error('Error fetching from api');
  return response.json();
};
export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [currentOrderIndex, setCurrentOrderIndex] = useState(0);
  const stages = ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
  const [currentStage, setCurrentStage] = useState<OrderStatus>(
    OrderStatus.Placed
  );

  const handleAdvanceStatus = () => {
    currentStage < OrderStatus.Delivered &&
      setCurrentStage((stage) => stage + 1);
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const orders = await getOrder();
        console.log({ orders });
        setOrders(
          MOCK_ORDERS.map((order) => {
            return { ...order } as Order;
          })
        ); // Note: I'm only setting orders to mock object here cause the API I was given doesn't work...
      } catch (error) {
        console.error('Error fetching orders, ', error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading orders...</p>;
  if (!orders) return <div>No orders fetched</div>;

  const currentOrder: Order = orders[currentOrderIndex];
  const driver = currentOrder.driver;
  const subtotal = currentOrder.subtotal;
  const tax = (currentOrder.tax / 100) * subtotal;
  const deliveryFee = currentOrder.deliveryFee;
  const total = subtotal + tax + deliveryFee;

  const status = stages[currentStage];

  const remainingStages = 3 - currentStage;
  const minutesRemaining = remainingStages * 10;
  const etaTime = currentOrder.placedAt + minutesRemaining * 60 * 1000;

  return (
    <div>
      <h1>ORDER #{currentOrderIndex + 1}</h1>
      <p>{currentOrder.restaurant}</p>
      <p>Placed at {formatTime(currentOrder.placedAt)}</p>
      <br />
      <h2>ORDER STATUS</h2>
      <div className="progress-bar" style={{ display: 'flex', gap: '10px' }}>
        {stages.map((stage, index) => {
          const barColor =
            index < currentStage
              ? 'green'
              : index > currentStage
              ? 'grey'
              : 'blue';
          return (
            <div key={index} className="stage">
              <div style={{ border: `1px solid ${barColor}` }} />
              <span>{stage}</span>
            </div>
          );
        })}
      </div>
      <p>Stage: {status}</p>
      {driver && currentStage >= OrderStatus.OutForDelivery && (
        <div>
          <p>🚗 Driver on the way! </p>
          <p>
            {driver.name} • {driver.vehicle} • ⭐ {driver.rating}
          </p>
        </div>
      )}
      <p>Estimated delivery: {formatTime(etaTime)}</p>
      <button
        onClick={handleAdvanceStatus}
        disabled={currentStage === OrderStatus.Delivered}
      >
        Advance Status
      </button>
      <br />
      <h2>ORDER ITEMS</h2>
      <ul>
        {currentOrder.items.map((item) => {
          return (
            <div style={{ display: 'flex', gap: '10px' }} key={item.name}>
              <p>{item.quantity}x</p>
              <p>{item.name}</p>
              <p>${item.price.toFixed(2)}</p>
            </div>
          );
        })}
      </ul>
      <p>Subtotal: {subtotal.toFixed(2)}</p>
      <p>Tax: {tax.toFixed(2)}</p>
      <p>Delivery Fee: {deliveryFee.toFixed(2)}</p>
      <p>TOTAL: {total.toFixed(2)}</p>
    </div>
  );
}
