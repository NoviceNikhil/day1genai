'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Loader2, X } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image?: string;
}

interface ProductSearchBarProps {
  onProductSelect?: (product: Product) => void;
  placeholder?: string;
  debounceMs?: number;
}

// Mock search function - replace with your API call
const mockSearchProducts = async (query: string): Promise<Product[]> => {
  if (!query.trim()) return [];
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 400));
  
  const allProducts: Product[] = [
    { id: 1, name: "Wireless Headphones", price: 79.99, category: "Electronics" },
    { id: 2, name: "Smart Watch Pro", price: 249.99, category: "Electronics" },
    { id: 3, name: "Laptop Backpack", price: 49.99, category: "Fashion" },
    { id: 4, name: "Mechanical Keyboard", price: 129.99, category: "Electronics" },
    { id: 5, name: "Stainless Steel Water Bottle", price: 24.99, category: "Home" },
    { id: 6, name: "Noise Cancelling Earbuds", price: 129.99, category: "Electronics" },
    { id: 7, name: "Ergonomic Office Chair", price: 399.99, category: "Furniture" },
  ];
  
  const lowerQuery = query.toLowerCase();
  return allProducts
    .filter(p => 
      p.name.toLowerCase().includes(lowerQuery) || 
      p.category.toLowerCase().includes(lowerQuery)
    )
    .slice(0, 8);
};

export default function ProductSearchBar({
  onProductSelect,
  placeholder = "Search products...",
  debounceMs = 300,
}: ProductSearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    
    try {
      const products = await mockSearchProducts(searchQuery);
      setResults(products);
      setIsOpen(products.length > 0);
      setHighlightedIndex(-1);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle input change with debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    
    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Set new debounce timeout
    timeoutRef.current = setTimeout(() => {
      performSearch(value);
    }, debounceMs);
  };

  // Clear search
  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
        break;
        
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && results[highlightedIndex]) {
          handleSelect(results[highlightedIndex]);
        }
        break;
        
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleSelect = (product: Product) => {
    onProductSelect?.(product);
    setQuery(product.name); // Optional: fill input with selected name
    setIsOpen(false);
    setResults([]);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-md mx-auto">
      {/* Search Input */}
      <div className="relative group">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Search size={18} />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 bg-white border border-gray-300 rounded-xl 
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     text-sm placeholder:text-gray-400 transition-all"
          aria-label="Search products"
          autoComplete="off"
        />
        
        {/* Clear button */}
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute right-12 top-1/2 -translate-y-1/2">
            <Loader2 size={18} className="animate-spin text-blue-500" />
          </div>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute mt-2 w-full bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 max-h-[320px] overflow-auto">
          {results.map((product, index) => (
            <div
              key={product.id}
              onClick={() => handleSelect(product)}
              className={`px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors
                         ${highlightedIndex === index ? 'bg-blue-50' : ''}`}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              {/* Optional image placeholder */}
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-xs text-gray-400">
                📦
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">{product.name}</div>
                <div className="text-xs text-gray-500">{product.category}</div>
              </div>
              
              <div className="text-right">
                <div className="font-semibold text-emerald-600">
                  ${product.price.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
          
          {results.length === 0 && query && !isLoading && (
            <div className="px-4 py-8 text-center text-gray-500 text-sm">
              No products found for "{query}"
            </div>
          )}
        </div>
      )}

      {/* Keyboard hint */}
      {isOpen && results.length > 0 && (
        <div className="absolute -bottom-6 left-0 text-[10px] text-gray-400 flex gap-4">
          <span>↑ ↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      )}
    </div>
  );
}
