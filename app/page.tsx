'use client';

/**
 * Core Features (Must Have - Target 40 min):

Menu Display

Fetch menu items from API ✅ 10min
Display: image, name, price, description ✅ 10min
Group by category (Appetizers, Mains, Desserts) ✅ 10min
Show item count per category 

┌──────────────────────────────────────────────────┐
│  🍔 Restaurant Name            Cart (3 items) 🛒 │
├──────────────────────────────────────────────────┤
│  [All] [Appetizers] [Mains] [Desserts]          │
├──────────────────────────────────────────────────┤
│  APPETIZERS (2)                                  │
│  ┌─────────┐  ┌─────────┐                       │
│  │  [img]  │  │  [img]  │                       │
│  │ Caesar  │  │ Fries   │                       │
│  │ Salad   │  │ $4.99   │                       │
│  │ $8.99   │  └─────────┘                       │
│  └─────────┘                                     │
│                                                  │
│  MAINS (3)                                       │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐         │
│  │  [img]  │  │  [img]  │  │  [img]  │         │
│  │ Burger  │  │ Pizza   │  │ Salmon  │         │
│  │ $12.99  │  │ $14.99  │  │ $18.99  │         │
│  └─────────┘  └─────────┘  └─────────┘         │
└──────────────────────────────────────────────────┘


Item Customization Modal

Click an item to open customization modal ✅ 21min
Show item details (image, name, price, description) ✅ 21min
Add quantity selector (1-10)  ✅ 26min
Optional: "Special Instructions" text field
Calculate and show total price (price × quantity) ✅ 28min
"Add to Cart" button  ✅ 2min
modifiers:  ✅ 21min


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

Display cart items with: name, quantity, price, subtotal  ✅ 47min
Show cart total ✅ 68min
Remove item from cart ✅ 64min
Update quantity inline (+ / - buttons)  ✅ 61min
Empty cart message ✅ 69min
Cart badge showing item count  ✅ 70min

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

Close modal with X button or clicking outside✅ 74min
ESC key to close✅ 74min
Can't add item with quantity 0✅ 70min
 */

import { lazy, useEffect, useState } from 'react';
import { MENU_ITEMS } from './constants';

interface Modifier {
  id: number;
  name: string;
  price: number;
}
0;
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

const getMenuItems = () => {
  return MENU_ITEMS;
};

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [modalModiferSum, setModalModiferSum] = useState<number>(0);

  const calculateItemTotal = () => {
    if (!selectedItem) return 0;
    const basePrice = selectedItem.price;
    const modifierTotal = selectedModifiers.reduce((sum, modId) => {
      const modifier = selectedItem.modifiers.find((m) => m.id === modId);
      return sum + (modifier?.price || 0);
    }, 0);
    return (basePrice + modifierTotal) * modalQuantity;
  };

  const handleSelect = (itemID: number) => {
    setSelectedModifiers([]);
    const item = menuItems.find((item) => item.id === itemID);
    if (!item) throw new Error('Item with ID does not exist');
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleAddOrRemoveModifier = (modifierID: number) => {
    if (!selectedItem) throw new Error('Item must be selected first');
    const targetModifier = selectedItem.modifiers.find(
      (modifier) => modifier.id === modifierID
    );
    if (!targetModifier) throw new Error('Modifier ID not found');
    if (selectedModifiers.includes(modifierID)) {
      setSelectedModifiers(selectedModifiers.filter((id) => id !== modifierID));
      setModalModiferSum(modalModiferSum - targetModifier.price);
    } else {
      setSelectedModifiers([...selectedModifiers, modifierID]);
      setModalModiferSum(modalModiferSum + targetModifier.price);
    }
  };

  const handleChangeQuantity = (action: '+' | '-') => {
    setModalQuantity(
      action === '+'
        ? Math.min(10, modalQuantity + 1)
        : Math.max(1, modalQuantity - 1)
    );
  };

  const handleCartChangeQuantity = (cartItemID: number, action: '+' | '-') => {
    setCartItems(
      cartItems.map((cartItem) => {
        if (cartItem.id !== cartItemID) return cartItem;
        const newQuantity =
          action === '+'
            ? Math.min(10, cartItem.quantity + 1)
            : Math.max(1, cartItem.quantity - 1);
        const newSubtotal =
          (cartItem.subtotal / cartItem.quantity) * newQuantity;
        console.log({ cartItem, newQuantity, newSubtotal });
        return { ...cartItem, quantity: newQuantity, subtotal: newSubtotal };
      })
    );
  };

  const handleRemoveCartItem = (cartItemID: number) => {
    setCartItems(cartItems.filter((cartItem) => cartItem.id !== cartItemID));
  };

  const handleAddToCart = () => {
    if (!selectedItem) throw new Error('Item must be selected first');
    const newSelectedModifiers = selectedItem.modifiers.filter((modifier) => {
      return selectedModifiers.includes(modifier.id);
    });
    const modifierAdditionalPrices = newSelectedModifiers.map(
      (modifier) => modifier.price
    );

    const subtotal = calculateItemTotal();

    const newCartItem: CartItem = {
      id: Date.now(),
      menuItemId: selectedItem.id,
      name: selectedItem.name,
      price: selectedItem.price,
      quantity: modalQuantity,
      selectedModifiers: newSelectedModifiers,
      subtotal,
    };
    setCartItems([...cartItems, newCartItem]);
    // Resets state
    setSelectedItem(null);
    setModalQuantity(1);
    setIsModalOpen(false);
    setSelectedModifiers([]);
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    console.log(e.key);
    if (e.key === 'Escape' || e.key.toLowerCase() === 'x') {
      e.preventDefault();
      // Resets state
      setSelectedItem(null);
      setModalQuantity(1);
      setIsModalOpen(false);
      setSelectedModifiers([]);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleAddToCart();
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = getMenuItems();
        setMenuItems(data);
      } catch (error) {
        console.error('Error loading data: ', error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading data...</p>;
  if (menuItems.length === 0) return <p>No menu items returned...</p>;

  const categories = Array.from(
    new Set(menuItems.map((menuItem) => menuItem.category))
  );

  const modalSubtotal = selectedItem
    ? selectedItem.price * modalQuantity + modalModiferSum
    : 0;

  const cartSubtotal = cartItems
    .map((cartItem) => cartItem.subtotal)
    .reduce((acc, val) => acc + val, 0);
  const tax = 0.08 * cartSubtotal;
  const delivery = 5;
  const total = cartSubtotal + tax + delivery;

  return (
    <div>
      <h1>🍔 Restaurant Name </h1>
      {categories.map((category) => {
        return (
          <div style={{ display: 'flex', flexDirection: 'row', gap: '40px' }}>
            <h2>{category}</h2>
            {menuItems.map((menuItem) => {
              return (
                menuItem.category === category && (
                  <div
                    key={menuItem.id}
                    onClick={() => handleSelect(menuItem.id)}
                  >
                    <img
                      src={menuItem.image}
                      alt={menuItem.description}
                      width={100}
                    />
                    <p>{menuItem.name}</p>
                    <p>${menuItem.price}</p>
                  </div>
                )
              );
            })}
          </div>
        );
      })}
      {/* Modal */}
      {isModalOpen && selectedItem && (
        <div>
          <p>{selectedItem.name}</p>
          <p>{selectedItem.description}</p>
          {selectedItem.modifiers.map((modifier) => {
            return (
              <div key={modifier.id}>
                <input
                  type="checkbox"
                  value={modifier.name}
                  id={modifier.id.toString()}
                  onChange={() => handleAddOrRemoveModifier(modifier.id)}
                  checked={selectedModifiers.includes(modifier.id)}
                />
                <label htmlFor={modifier.id.toString()}>
                  {modifier.name} (+{modifier.price})
                </label>
              </div>
            );
          })}
          <button onClick={() => handleChangeQuantity('-')}>-</button>
          <p>{modalQuantity}</p>
          <button onClick={() => handleChangeQuantity('+')}>+</button>
          <p>Total: ${modalSubtotal.toFixed(2)}</p>
          <button onClick={handleAddToCart}>Add to Cart</button>
        </div>
      )}
      {/* Cart */}
      <h1>Your Cart ({cartItems.length})</h1>
      {cartItems.length === 0 ? (
        <p>Empty cart...</p>
      ) : (
        cartItems.map((cartItem) => {
          return (
            <div style={{ display: 'flex', flexDirection: 'row', gap: '40px' }}>
              <p>{cartItem.name}</p>
              <p>${cartItem.subtotal.toFixed(2)}</p>
              <button
                onClick={() => handleCartChangeQuantity(cartItem.id, '-')}
              >
                -
              </button>
              <p>{cartItem.quantity}</p>
              <button
                onClick={() => handleCartChangeQuantity(cartItem.id, '+')}
              >
                +
              </button>
              <button onClick={() => handleRemoveCartItem(cartItem.id)}>
                Remove
              </button>
            </div>
          );
        })
      )}
      <p>Subtotal: {cartSubtotal.toFixed(2)}</p>
      <p>Tax (8%): {tax.toFixed(2)}</p>
      <p>Delivery: {delivery.toFixed(2)}</p>
      <p>TOTAL: {total.toFixed(2)}</p>
    </div>
  );
}
