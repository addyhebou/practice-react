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

const getProducts = async () => {
  const response = await fetch('https://fakestoreapi.com/products');
  if (!response.ok) throw new Error('Error fetching from fake store API');
  return response.json();
};

interface Rating {
  rate: number;
  count: number;
}
interface Products {
  category: string;
  description: string;
  id: number;
  image: string;
  price: number;
  rating: Rating;
  title: string;
}

type SortBy = 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc' | 'none';

function useDebounce<T>(initialValue: T, delay: number): T {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      setValue(initialValue);
    }, delay);

    return () => {
      console.log('clean up and resetting timer');
      clearTimeout(timer);
    };
  }, [initialValue, delay]);

  return value;
}

export default function Home() {
  const [products, setProducts] = useState<Products[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [filteredCategory, setFilteredCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortBy>('none');

  const debouncedSearch = useDebounce(searchTerm, 500);

  const handleFilterCategory = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilteredCategory(e.target.value);
  };

  const handleSort = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value as SortBy);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Returns true if the searchTerm is found within the target string
  const productMatchesSearch = (target: string, searchTerm: string): boolean =>
    target.toLowerCase().includes(searchTerm.toLowerCase());

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching api: ', (error as Error).message);
        setError(error as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error fetching data...</div>;
  if (products.length === 0) return <div>No products fetched...</div>;

  // Returns the filtered products that match the category filter and the search term
  const filteredProducts = [...products].filter((product) => {
    if (filteredCategory === 'all')
      return productMatchesSearch(product.title, debouncedSearch);
    return (
      product.category === filteredCategory &&
      productMatchesSearch(product.title, debouncedSearch)
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'name-asc') return b.title.localeCompare(a.title);
    if (sortBy === 'name-desc') return a.title.localeCompare(b.title);
    return 0; // sortBy === 'none'
  });

  // Removes duplicate categories from the fetched products
  const filteredCategories = [
    'all',
    ...new Set(products.map((product) => product.category)),
  ];

  console.log({
    filteredProducts,
    searchTerm,
    filteredCategory,
    filteredCategories,
    sortedProducts,
  });

  return (
    <div>
      <h1>Product List</h1>
      {/* Search Bar */}
      <input
        value={searchTerm}
        onChange={handleSearch}
        placeholder="Search products"
      />
      {/* Filter Dropdown */}
      <select onChange={handleFilterCategory} value={filteredCategory}>
        {filteredCategories.map((category, i) => {
          return (
            <option key={category} value={category}>
              {category}
            </option>
          );
        })}
      </select>
      {/* Sort By Price Dropdown */}
      <select onChange={handleSort}>
        <option value={'price-desc'}>Price: Highest to Lowest</option>
        <option value={'price-asc'}>Price: Lowest to Highest</option>
        <option value={'name-asc'}>Alphabetical: Z to A</option>
        <option value={'name-desc'}>Alphabetical: A to Z</option>
        <option value={'none'}>No sort</option>
      </select>
      {/* Product List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {sortedProducts.length === 0 ? (
          <div>No products match your search</div>
        ) : (
          sortedProducts.map((product) => {
            return (
              <div key={product.id}>
                <p>Title: {product.title}</p>
                <p>Category: {product.category}</p>
                <p>💵 Price: {product.price}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
