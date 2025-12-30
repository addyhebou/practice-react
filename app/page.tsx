'use client';
import { useEffect, useState } from 'react';

// Create a component that fetches data with proper loading, error, and success states. Include retry functionality.

export default function Home() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);
  const fetchMethod = async () => {
    const response = await fetch('https://jsonplaceholder.typicode.com/users');
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMethod();
      setData(data);
    } catch (error) {
      console.error('Error fetching: ', error);
      setError(error as Error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) {
    return (
      <div>
        <p>Error: {error.message}</p>
        <button onClick={fetchData}>Retry fetch</button>
      </div>
    );
  }
  if (!data) return <p>No data fetched...</p>;
  return (
    <div>
      <h1>Fetch</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
