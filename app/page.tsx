'use client';

/**
 * Core Features (Must Have - Target 40 min):

Menu Display

Fetch menu items from API
Display: image, name, price, description
Group by category (Appetizers, Mains, Desserts)
Show item count per category ✅ 14min


Item Customization Modal

Click an item to open customization modal ✅ 22min
Show item details (image, name, price, description) ✅ 22min
Add quantity selector (1-10) ✅ 27min
Optional: "Special Instructions" text field
Calculate and show total price (price × quantity)  ✅ 28min
"Add to Cart" button ✅ 59min
modifiers: ✅ 56min


Click item → Modal opens:

┌──────────────────────────────────────┐
│  Classic Burger              [X]     │
├──────────────────────────────────────┤
│  [Large Image]                       │
│                                      │
│  Beef patty with lettuce, tomato...  │
│                                      │
│  □ Extra Cheese (+$1.50)             │
│  □ Bacon (+$2.00)                    │
│  □ Avocado (+$1.50)                  │
│                                      │
│  Special Instructions:               │
│  [_____________________________]     │
│                                      │
│  Quantity: [-] 2 [+]                 │
│                                      │
│  Total: $25.98                       │
│  [Add to Cart]                       │
└──────────────────────────────────────┘


Shopping Cart

Display cart items with: name, quantity, price, subtotal  ✅70min
Show cart total ✅84min
Remove item from cart ✅75min
Update quantity inline (+ / - buttons)  ✅70min
Empty cart message ✅85min
Cart badge showing item count ✅85min

┌────────────────────────────────────────────────┐
│  🍔 Restaurant Menu            Cart (3) 🛒     │
├────────────────────┬───────────────────────────┤
│                    │  YOUR CART                │
│  MENU ITEMS        │  ─────────────────────    │
│                    │                           │
│  [Category filter] │  Classic Burger           │
│                    │  + Extra Cheese, Bacon    │
│  ┌──────┐         │  [-] 2 [+]      $31.98   │
│  │ img  │         │  [Remove]                 │
│  │Burger│         │  ─────────────────────    │
│  │$12.99│         │                           │
│  └──────┘         │  Caesar Salad             │
│                    │  + Add Chicken            │
│                    │  [-] 1 [+]      $11.99   │
│                    │  [Remove]                 │
│                    │  ─────────────────────    │
│                    │                           │
│                    │  Subtotal:        $43.97  │
│                    │  Tax (8%):         $3.52  │
│                    │  Delivery:         $5.00  │
│                    │  ═════════════════════    │
│                    │  TOTAL:           $52.49  │
│                    │                           │
│                    │  [Checkout]               │

Price Calculations

Item subtotal = price × quantity
Cart total = sum of all subtotals
Display with 2 decimal places


Modal Controls

Close modal with X button or clicking outside
ESC key to close
Can't add item with quantity 0
 */

import { lazy, useEffect, useState } from 'react';
import { MENU_ITEMS } from './constants';

interface Modifier {
  id: number;
  name: string;
  price: number;
}
interface CartItem {
  id: number; // unique cart item ID (not menu item ID!)
  menuItemId: number;
  name: string;
  price: number; // base price
  quantity: number;
  selectedModifiers: Modifier[];
  specialInstructions?: string;
  subtotal: number; // (price + modifier prices) × quantity
}

interface MenuItem {
  id: number;
  name: string;
  price: number; // base price
  description: string;
  image: string;
  category: string;
  modifiers: Modifier[];
}

interface Cart {
  id: number;
  cartItems: CartItem[];
}

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<number[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<Cart>({ id: Date.now(), cartItems: [] });

  const calculateItemTotal = () => {
    if (!selectedItem) return 0;
    const basePrice = selectedItem.price;
    const modifierTotal = selectedModifiers.reduce((sum, modId) => {
      const modifier = selectedItem.modifiers.find((m) => m.id === modId);
      return sum + (modifier?.price || 0);
    }, 0);
    return (basePrice + modifierTotal) * modalQuantity;
  };

  const handleSelectItem = (itemID: number) => {
    setSelectedModifiers([]);
    const item = menuItems.find((item) => item.id === itemID);
    if (!item) throw new Error(`Coultnot find menu item with ID: ${itemID}`);
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleQuantity = (action: '+' | '-') => {
    setModalQuantity((quantity) =>
      action === '+' ? Math.min(quantity + 1, 10) : Math.max(1, quantity - 1)
    );
  };
  const handleCartQuantity = (cartItemID: number, action: '+' | '-') => {
    setCart({
      ...cart,
      cartItems: cart.cartItems.map((item) =>
        item.id === cartItemID
          ? {
              ...item,
              quantity:
                action === '+'
                  ? Math.min(item.quantity + 1, 10)
                  : Math.max(1, item.quantity - 1),
            }
          : item
      ),
    });
  };

  const handleRemoveItem = (cartItemID: number) => {
    setCart({
      ...cart,
      cartItems: cart.cartItems.filter(
        (cartItem) => cartItem.id !== cartItemID
      ),
    });
  };

  const handleSetModifier = (e: React.ChangeEvent<HTMLFormElement>) => {
    if (!selectedItem) throw new Error('Item must be selected first');
    const targetItem = menuItems.find((item) => item.id === selectedItem.id);
    if (!targetItem)
      throw new Error(`No menu item with id: ${selectedItem.id} exists`);
    const modifier = targetItem.modifiers.find(
      (modifier) => modifier.name === e.target.value
    );
    if (!modifier)
      throw new Error(`No modifier with name: ${e.target.value} exists`);
    selectedModifiers.includes(modifier.id)
      ? setSelectedModifiers(
          [...selectedModifiers].filter((id) => id !== modifier.id)
        )
      : setSelectedModifiers([...selectedModifiers, modifier.id]);
  };

  const handleAddToCart = () => {
    if (!selectedItem) throw new Error('Item must be selected');
    const modifierPrices = selectedModifiers.map((id) => {
      const modifier: Modifier | undefined = selectedItem.modifiers.find(
        (modifier) => modifier.id === id
      );
      if (!modifier) throw new Error(`No modifier with id: ${id} exists`);
      return modifier.price;
    });
    const reducedModifierTotal = modifierPrices.reduce(
      (acc, val) => acc + val,
      0
    );
    const newCartItem: CartItem = {
      id: Date.now(),
      menuItemId: selectedItem.id,
      name: selectedItem.name,
      price: selectedItem.price + reducedModifierTotal,
      quantity: modalQuantity,
      selectedModifiers: selectedItem.modifiers,
      subtotal: (selectedItem.price + reducedModifierTotal) * modalQuantity,
    };
    setCart({ ...cart, cartItems: [...cart.cartItems, newCartItem] });
    setSelectedItem(null);
    setModalQuantity(1);
    setSelectedModifiers([]);
    setIsModalOpen(false);
  };

  useEffect(() => {
    const fetchData = () => {
      try {
        setLoading(true);
        setMenuItems(MENU_ITEMS as MenuItem[]);
      } catch (error) {
        console.error('Error laoding data: ', error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading...</p>;
  if (menuItems.length === 0) return <p>No menu items...</p>;

  const categories = Array.from(
    new Set([...menuItems].map((item) => item.category))
  );

  const totalsForEachItem = cart.cartItems.map(
    (cartItem) => cartItem.price * cartItem.quantity
  );
  const subTotal = totalsForEachItem.reduce((acc, val) => acc + val, 0);
  const tax = 0.08 * subTotal;
  const delivery = 5;
  const total = subTotal + tax + delivery;
  return (
    <div>
      <h1>🍔 Restaurant Name </h1>
      {categories.map((category) => {
        const items = menuItems.filter((item) => item.category === category);
        const count = items.length;
        return (
          <div>
            <h2>
              {category} ({count})
              <ul>
                {items.map((item) => (
                  <li onClick={() => handleSelectItem(item.id)}>
                    <img src={item.image} alt={item.description} width={100} />
                    <p>{item.name}</p>
                    <p>💵${item.price}</p>
                  </li>
                ))}
              </ul>
            </h2>
          </div>
        );
      })}
      {/* Modal */}
      {isModalOpen && selectedItem && (
        <div>
          <h2>{selectedItem.name}</h2>
          <img
            src={selectedItem.image}
            alt={selectedItem.description}
            width={100}
          />
          <p>{selectedItem.description}</p>
          {selectedItem.modifiers.map((modifier) => {
            return (
              <form onChange={handleSetModifier}>
                <input
                  type="checkbox"
                  id={modifier.id.toString()}
                  name={modifier.name}
                  value={modifier.name}
                />
                <label htmlFor={modifier.id.toString()}>{modifier.name}</label>
              </form>
            );
          })}
          <p>Quantity: </p>
          <button onClick={() => handleQuantity('-')}>-</button>
          <p>{modalQuantity}</p>
          <button onClick={() => handleQuantity('+')}>+</button>
          <p>Total: ${calculateItemTotal().toFixed(2)}</p>
          <button onClick={handleAddToCart}>Add To Cart</button>
        </div>
      )}
      {/* Cart */}
      <div>
        <h2>Your Cart ({cart.cartItems.length})</h2>
        {cart.cartItems.length === 0 ? (
          <p>Empty cart</p>
        ) : (
          <ul>
            {cart.cartItems.map((item) => {
              return (
                <li>
                  <p>{item.name}</p>
                  <p>
                    +{' '}
                    {item.selectedModifiers
                      .map((modifier) => modifier.name)
                      .join(', ')}
                  </p>
                  <button onClick={() => handleCartQuantity(item.id, '-')}>
                    -
                  </button>
                  <p>{item.quantity}</p>
                  <button onClick={() => handleCartQuantity(item.id, '+')}>
                    +
                  </button>
                  <p>💵${(item.price * item.quantity).toFixed(2)}</p>
                  <button onClick={() => handleRemoveItem(item.id)}>
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p>Subtotal: ${subTotal.toFixed(2)} </p>
        <p>Tax (8%): ${tax.toFixed(2)} </p>
        <p>Delivery: ${delivery.toFixed(2)} </p>
        <p>TOTAL: {total.toFixed(2)} </p>
      </div>
    </div>
  );
}
