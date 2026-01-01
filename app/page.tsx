'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * 🎯 HARD MODE MOCK INTERVIEW - START NOW

Your Challenge: Real-Time Collaborative Shopping Cart
Time Limit: 60 minutes (harder, so more time)
Scenario: You're building a shared shopping cart for DoorDash where multiple users can add/remove items in real-time, similar to a group order feature.

Requirements:
Core Features (Must Have):

Product Catalog

Fetch products from API // ✅ 1. 11 min
Display in a grid with: image, name, price, description  // ✅ 2. 14 min
Search products by name (debounced) // ✅ 3. 25 min
Filter by category // ✅ 4. 32 min


Shopping Cart

Add items to cart // ✅ 5. 47 min
Adjust quantity (+ / - buttons) // ✅ 6. 53 min
Remove items // ✅ 7. 55 min
Show subtotal per item (price × quantity)
Show cart total ✅ 8. 71 min (defining new cart state along with saving total and increasing totals based on all handle functions)
Empty cart state ✅ 8. 71 min (defining new cart state along with saving total and increasing totals based on all handle functions)


Quantity Limits & Validation

Maximum 10 of any single item // ✅ 6. 53 min
Minimum 1 (can't go below, must use remove button) // ✅ 6. 53 min
Disable + button when at max // ✅ 6. 53 min
Show error message if user tries to exceed limit // ✅ 6. 53 min


Cart Persistence

Save cart to localStorage
Restore cart on page reload
Handle localStorage errors gracefully


Order Summary Panel

Show item count (e.g., "5 items")
Subtotal  ✅ 9. 81 min 
Tax (8% of subtotal)  ✅ 9. 81 min 
Delivery fee ($5 if subtotal < $30, free if ≥ $30)  ✅ 10. 85 min
Final total ✅ 10. 85 min



Bonus Features (DoorDash-specific):

Special Instructions

Each cart item can have optional text note
"Add special instructions" button per item
Toggle text input to add/edit note


Promo Code

Input field for promo code
Hardcode: "SAVE10" = 10% off subtotal
"FREESHIP" = free delivery
Show "Invalid code" for other inputs
Apply discount to final total


Item Availability

Some items marked as "out of stock" (randomly or hardcoded)
Can't add out-of-stock items to cart
Show "Out of Stock" badge
If item in cart becomes out of stock, show warning




API to Use:
typescript// Products API
fetch('https://fakestoreapi.com/products')

// Response format:
{
  id: 1,
  title: "Product name",
  price: 109.95,
  description: "Description...",
  category: "electronics",
  image: "https://...",
  rating: { rate: 3.9, count: 120 }
}
```

---

## Expected Layout:
```
┌─────────────────────────────────────────────────┐
│  [Search: ______] [Category: ▼] [Cart (3) 🛒]   │
├─────────────────────┬───────────────────────────┤
│  PRODUCTS           │  CART SUMMARY              │
│                     │  ┌─────────────────────┐  │
│  ┌────┐ ┌────┐     │  │ Item 1  [+] 2 [-]   │  │
│  │img │ │img │     │  │ $20.00   [Remove]   │  │
│  │$10 │ │$20 │     │  ├─────────────────────┤  │
│  └────┘ └────┘     │  │ Item 2  [+] 1 [-]   │  │
│                     │  │ $10.00   [Remove]   │  │
│  ┌────┐ ┌────┐     │  ├─────────────────────┤  │
│  │img │ │img │     │  │ Subtotal:    $30.00 │  │
│  │$15 │ │$25 │     │  │ Tax (8%):     $2.40 │  │
│  └────┘ └────┘     │  │ Delivery:      FREE │  │
│                     │  │ ─────────────────── │  │
│                     │  │ TOTAL:       $32.40 │  │
│                     │  └─────────────────────┘  │
└─────────────────────┴───────────────────────────┘



Entities: Product, Cart, CartItem, Rating

Technical Challenges:

Complex State Management

Cart items with quantities
Multiple filters/search active
Promo codes affecting calculations
localStorage sync


Calculations

Accurate price math (avoid floating point errors)
Tax calculations
Conditional delivery fee
Promo code discounts


Performance

Debounced search
Efficient cart updates
Don't re-render products when cart changes


Edge Cases

Empty cart
localStorage full/disabled
Invalid quantities
Promo code validation
Out of stock items




CartItem Interface:
typescriptinterface CartItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
  image: string;
  specialInstructions?: string;
}

Evaluation Criteria:

Functionality (35%) - All core features working?
Code Organization (25%) - Clean, maintainable code?
State Management (20%) - Proper React patterns?
Calculations (10%) - Math accurate?
Edge Cases (10%) - Handles errors, limits, empty states?


Hints (Only if stuck > 20 min):
<details>
<summary>Click for hints (try without first!)</summary>
Cart State Structure:
typescriptconst [cart, setCart] = useState<CartItem[]>([]);

// Add to cart
const addToCart = (product) => {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    // Increment quantity
  } else {
    // Add new item
  }
};
localStorage Pattern:
typescriptuseEffect(() => {
  localStorage.setItem('cart', JSON.stringify(cart));
}, [cart]);

// On mount:
const saved = localStorage.getItem('cart');
if (saved) setCart(JSON.parse(saved));
Quantity Update:
typescriptconst updateQuantity = (id, delta) => {
  setCart(cart.map(item => 
    item.id === id 
      ? { ...item, quantity: Math.max(1, Math.min(10, item.quantity + delta)) }
      : item
  ));
};
</details>

Rules:

✅ All React hooks allowed
✅ TypeScript recommended
✅ Ask clarifying questions anytime
❌ No external libraries (no lodash, etc.)
❌ Focus on functionality over styling


⏰ TIMER STARTS NOW - 60 MINUTES
This is significantly harder than the last challenge:

More complex state (cart with quantities)
More calculations (tax, delivery, promo)
localStorage integration
More edge cases

Expected completion:

Junior: 90+ min
Mid: 55-70 min
Senior: 45-55 min

Go! Post your code when done or at 60 min mark! 🚀
Good luck - you got this! 💪
 */

const getProducts = async () => {
  const response = await fetch('https://fakestoreapi.com/products');
  if (!response.ok) throw new Error('Error fetching API');
  return response.json();
};

interface Rating {
  rate: number;
  count: number;
}
interface Product {
  productID: number;
  title: string;
  price: number;
  description: string;
  image: string;
  rating: Rating;
  category: string;
}

interface CartItem extends Product {
  cartItemID: number;
  cartID: number;
  quantity: number;
}

interface Cart {
  cartItems: CartItem[];
  cartID: number;
  total: number;
}

const useDebounce = (newValue: string): string => {
  const [debouncedValue, setDebouncedValue] = useState<string>(newValue);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(newValue);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [newValue]);

  return debouncedValue;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const currentCardID = Date.now();
  const [cart, setCart] = useState<Cart>({
    cartItems: [],
    cartID: currentCardID,
    total: 0,
  });
  const debouncedSearchTerm = useDebounce(searchTerm);
  const tax = 0.08;
  const deliveryFee = cart.total < 30 ? 5 : 0;

  const searchTermIsInProduct = (target: string, query: string) => {
    return target.toLowerCase().includes(query.toLowerCase());
  };
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleChangeCategoryFilter = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setCategoryFilter(e.target.value);
  };

  const handleAddToCart = (productID: number) => {
    const targetProduct: Product | undefined = products.find(
      (product) => product.productID === productID
    );
    if (!targetProduct) {
      console.error('Product ID cannot be found ', { productID });
      throw new Error('Product ID cannot be found');
    }
    const newCartItem: CartItem = {
      ...targetProduct,
      cartID: currentCardID,
      cartItemID: Date.now(),
      quantity: 1,
    };
    setCart({
      ...cart,
      cartItems: [...cart.cartItems, newCartItem],
      total: cart.total + newCartItem.price,
    });
  };

  const handleQuantity = (cartItemID: number, action: '+' | '-') => {
    const targetItem = [...cart.cartItems].find(
      (cartItem) => cartItem.cartItemID === cartItemID
    );
    if (!targetItem) throw new Error('Cannot find targetItem ID in cart');
    setCart({
      ...cart,
      cartItems: [...cart.cartItems].map((cartItem) => {
        if (cartItem.cartItemID === cartItemID) {
          if (cartItem.quantity === 10 && action === '+')
            throw new Error('Cannot exceed limit of 10 items');
          return {
            ...cartItem,
            quantity:
              action === '+'
                ? Math.min(cartItem.quantity + 1, 10)
                : Math.max(cartItem.quantity - 1, 1),
          };
        }
        return cartItem;
      }),
      total:
        action === '+'
          ? cart.total + (targetItem.quantity < 10 ? targetItem.price : 0)
          : cart.total - (targetItem.quantity > 1 ? targetItem.price : 0),
    });
  };

  const handleRemoveCartItem = (cartItemID: number) => {
    const targetItem = [...cart.cartItems].find(
      (cartItem) => cartItem.cartItemID === cartItemID
    );
    if (!targetItem) throw new Error('Cannot find targetItem ID in cart');
    const totalPriceToRemove = targetItem.price * targetItem.quantity;
    setCart({
      ...cart,
      cartItems: [...cart.cartItems].filter(
        (cartItem) => cartItem.cartItemID !== cartItemID
      ),
      total: cart.total - totalPriceToRemove,
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        console.log({ data });
        setProducts(
          [...data].map((product) => {
            return { ...product, productID: product.id, id: undefined };
          })
        );
      } catch (error) {
        console.error('Error calling getProducts(): ', error);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error getting products...</p>;
  if (products.length === 0) return <p>No products available...</p>;

  const categories = [
    'all',
    ...Array.from(new Set([...products].map((product) => product.category))),
  ];
  const searchedProducts = [...products].filter((product) => {
    return searchTermIsInProduct(product.title, debouncedSearchTerm);
  });
  const filteredProducts = [...searchedProducts].filter((product) => {
    if (categoryFilter === 'all') return true;
    return product.category === categoryFilter;
  });
  return (
    <div style={{ display: 'flex', gap: '20px', flexDirection: 'column' }}>
      <h1>Doordash</h1>
      <div style={{ display: 'flex', gap: '20px' }}>
        <label>Search:</label>
        <input
          value={searchTerm}
          onChange={handleSearch}
          placeholder="Search here"
        />
        <label>Category:</label>
        <select onChange={handleChangeCategoryFilter} value={categoryFilter}>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div style={{ display: 'flex', gap: '20px' }}>
        <div
          style={{
            display: 'flex',
            gap: '20px',
            flexDirection: 'column',
            flex: 1,
          }}
        >
          <h2>Products</h2>
          <ul style={{ display: 'flex', gap: '20px', flexDirection: 'column' }}>
            {filteredProducts.map((product) => {
              return (
                <li
                  key={product.productID}
                  onClick={() => handleAddToCart(product.productID)}
                >
                  <img
                    src={product.image}
                    width={100}
                    alt={product.description}
                  />
                  <p>
                    <span style={{ fontWeight: 'bold' }}>Title: </span>
                    {product.title}
                  </p>
                  <p>
                    <span style={{ fontWeight: 'bold' }}>💵 Price: </span>
                    {product.price}
                  </p>
                  <p>
                    <span style={{ fontWeight: 'bold' }}>💬 Description: </span>
                    {product.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
        {/* Right Side: Cart Summary */}
        <div
          style={{
            display: 'flex',
            gap: '20px',
            flexDirection: 'column',
            flex: 1,
          }}
        >
          <h2>Cart Summary</h2>
          {/* List Of Cart Items */}
          <ul>
            {cart.cartItems.length === 0 ? (
              <p>No items in cart...</p>
            ) : (
              // Cart Items List
              cart.cartItems.map((cartItem) => {
                return (
                  <li
                    style={{
                      display: 'flex',
                      gap: '20px',
                      flexDirection: 'row',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        gap: '20px',
                        flexDirection: 'column',
                        flex: 1,
                      }}
                    >
                      <p>Item {cartItem.cartItemID}</p>
                      <p>Title {cartItem.title}</p>
                      <p>${cartItem.price}</p>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '20px',
                        flexDirection: 'column',
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          gap: '20px',
                          flexDirection: 'row',
                          flex: 1,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        {' '}
                        <button
                          onClick={() =>
                            handleQuantity(cartItem.cartItemID, '-')
                          }
                        >
                          -
                        </button>
                        <p>{cartItem.quantity}</p>
                        <button
                          onClick={() =>
                            handleQuantity(cartItem.cartItemID, '+')
                          }
                          disabled={cartItem.quantity === 10}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() =>
                          handleRemoveCartItem(cartItem.cartItemID)
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
          <p>
            <span style={{ fontWeight: 'bold' }}>Subtotal: </span>${cart.total}
          </p>
          <p>
            <span style={{ fontWeight: 'bold' }}>Tax ({tax * 100}%): </span>$
            {cart.total * tax}
          </p>
          <p>
            <span style={{ fontWeight: 'bold' }}>Delivery:</span>
            {deliveryFee === 0 ? ' FREE' : `$${deliveryFee}`}
          </p>
          <p>
            <span style={{ fontWeight: 'bold' }}>TOTAL: </span>$
            {cart.total + cart.total * tax + deliveryFee}
          </p>
        </div>
      </div>
    </div>
  );
}
