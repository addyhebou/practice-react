'use client';
import { useEffect, useRef, useState } from 'react';

// What to build:
// A product list with search, filters, and sorting.
// Features:

// Fetch products from API

// Search bar (debounced) ✅ // 2. 37min (17min total)
// Filter by category (dropdown) // 1. 20min ✅
// Sort by price✅ (3. 46min)
// Sort by name ✅ (4. 52min)
// Display in grid/list view toggle
// Loading skeleton ✅

// Search bar (debounced) ✅ // 4. 46min
// Search ✅ // 4. 36min
// Filter by category (dropdown) ✅ // 1. 18min
// Sort by price ✅ // 2. 26min
// Sort by name ✅ // 3. 28min
// Display in grid/list view toggle
// Loading skeleton
// API: https://fakestoreapi.com/products

const getProducts = async () => {
  const response = await fetch('https://fakestoreapi.com/products');
  if (!response.ok) throw new Error('Error fetching from API');
  return response.json();
};

interface Rating {
  rate: number;
  count: number;
}
interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: Rating;
}

type SortBy = 'price-asc' | 'price-desc' | 'none' | 'name-asc' | 'name-desc';

function useDebounce(initialValue: string): string {
  const [debouncedValue, setDebouncedValue] = useState<string>(initialValue);
  useEffect(() => {
    console.log('Initializing timer');
    const timer = setTimeout(() => {
      console.log('Starting timer');
      setDebouncedValue(initialValue);
    }, 1000);

    return () => {
      console.log('Resetting timer');
      clearTimeout(timer);
    };
  }, [initialValue]);
  return debouncedValue;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortBy>('none');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchTerm);

  const handleChangeFilterCategory = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setCategoryFilter(e.target.value);
  };

  const handleSortBy = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as SortBy);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const searchTermFoundInProductTitle = (
    target: string,
    query: string
  ): boolean => {
    console.log({ target, query });
    return target.toLowerCase().includes(query.toLowerCase());
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error(
          'Error calling getProducts(): ',
          (error as Error).message
        );
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = [
    'all',
    ...Array.from(new Set([...products].map((product) => product.category))),
  ];

  // Filtering products by category filter
  const filteredProducts = [...products].filter((product) => {
    if (categoryFilter === 'all') return true;
    if (!product) return false;
    return product.category === categoryFilter;
  });

  // Filtering products by debouncedSearchTerm
  const searchedProducts = [...filteredProducts].filter((product) => {
    return searchTermFoundInProductTitle(product.title, debouncedSearchTerm);
  });

  // Sortying products by sort option
  const sortedProducts = [...searchedProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    else if (sortBy === 'price-desc') return b.price - a.price;
    else if (sortBy === 'name-asc') return a.title.localeCompare(b.title);
    else if (sortBy === 'name-desc') return b.title.localeCompare(a.title);
    else return 0; // sortBy === 'none'
  });

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading products</p>;
  if (products.length === 0) return <p>No products fetched</p>;

  return (
    <div>
      <h1>Product List</h1>
      {/* Filter Dropdown */}
      <select onChange={handleChangeFilterCategory} value={categoryFilter}>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      {/* Sort By Dropdown */}
      <select onChange={handleSortBy} value={sortBy}>
        <option key={'price-asc'} value={'price-asc'}>
          Price: Lowest to Highest
        </option>
        <option key={'price-desc'} value={'price-desc'}>
          Price: Highest to Lowest
        </option>
        <option key={'name-asc'} value={'name-asc'}>
          Name: A-Z
        </option>
        <option key={'name-desc'} value={'name-desc'}>
          Name: Z-A
        </option>
        <option key={'none'} value={'none'}>
          None
        </option>
      </select>
      {/* Search Bar */}
      <input
        value={searchTerm}
        onChange={handleSearch}
        placeholder="Search products"
      />
      {/* Product List */}
      <ul
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {sortedProducts.length === 0 ? (
          <li>No products found</li>
        ) : (
          sortedProducts.map((product) => {
            return (
              <li key={product.id} style={{}}>
                <p>Title: {product.title}</p>
                <p>📦 Category: {product.category}</p>
                <p>💵 Price: {product.price}</p>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
