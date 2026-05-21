import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';

// 1. Type Definitions
interface Product {
  id: string;
  title: string;
  category: string;
}

// 2. Mock API Setup
// Simulates a network request with a 600ms delay
const mockSearchAPI = async (searchQuery: string): Promise<Product[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const database: Product[] = [
        { id: '1', title: 'Wireless Keyboard', category: 'Electronics' },
        { id: '2', title: 'Mechanical Keyboard', category: 'Electronics' },
        { id: '3', title: 'Ergonomic Mouse', category: 'Electronics' },
        { id: '4', title: 'Laptop Stand', category: 'Accessories' },
        { id: '5', title: 'USB-C Hub', category: 'Accessories' },
      ];
      
      const filtered = database.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      resolve(filtered);
    }, 600);
  });
};

// 3. Main Component
export const ProductSearchBar: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const wrapperRef = useRef<HTMLDivElement>(null);

  // Debounce logic and API call
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setIsOpen(true);

    const debounceTimer = setTimeout(async () => {
      try {
        const data = await mockSearchAPI(query);
        setResults(data);
      } catch (error) {
        console.error('Search failed', error);
      } finally {
        setIsLoading(false);
        setSelectedIndex(-1); 
      }
    }, 500); 

    return () => clearTimeout(debounceTimer);
  }, [query]);

  // Handle clicking outside the component to close the dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard Navigation Logic
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleSelectProduct(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleSelectProduct = (product: Product) => {
    setQuery(product.title);
    setIsOpen(false);
    console.log('Navigating to:', product);
  };

  return (
    <div 
      ref={wrapperRef} 
      style={{ position: 'relative', width: '100%', maxWidth: '400px', margin: '0 auto' }}
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search products..."
        style={{
          width: '100%',
          padding: '12px 16px',
          fontSize: '16px',
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          boxSizing: 'border-box',
          outline: 'none',
        }}
      />

      {isOpen && (query.trim().length > 0) && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            right: 0,
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            zIndex: 50,
            maxHeight: '300px',
            overflowY: 'auto',
          }}
        >
          {isLoading ? (
            <div style={{ padding: '16px', color: '#6b7280', textAlign: 'center' }}>
              Searching...
            </div>
          ) : results.length > 0 ? (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {results.map((product, index) => (
                <li
                  key={product.id}
                  onClick={() => handleSelectProduct(product)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    backgroundColor: index === selectedIndex ? '#f3f4f6' : '#ffffff',
                    borderBottom: '1px solid #f3f4f6',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <span style={{ fontWeight: 500, color: '#111827' }}>
                    {product.title}
                  </span>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>
                    {product.category}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div style={{ padding: '16px', color: '#6b7280', textAlign: 'center' }}>
              No products found.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
