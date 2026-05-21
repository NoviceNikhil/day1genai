import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  KeyboardEvent,
} from "react";

type Product = {
  id: number;
  name: string;
  price: number;
};

type ProductSearchBarProps = {
  products: Product[];
  debounceDelay?: number;
};

const ProductSearchBar: React.FC<ProductSearchBarProps> = ({
  products,
  debounceDelay = 500,
}) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce logic
  useEffect(() => {
    setLoading(true);

    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setLoading(false);
    }, debounceDelay);

    return () => clearTimeout(timer);
  }, [query, debounceDelay]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    if (!debouncedQuery.trim()) return [];

    return products.filter((product) =>
      product.name.toLowerCase().includes(debouncedQuery.toLowerCase())
    );
  }, [debouncedQuery, products]);

  // Reset highlighted index when results change
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [filteredProducts]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!filteredProducts.length) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredProducts.length - 1 ? prev + 1 : 0
        );
        break;

      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredProducts.length - 1
        );
        break;

      case "Enter":
        if (highlightedIndex >= 0) {
          const selected = filteredProducts[highlightedIndex];
          setQuery(selected.name);
          setIsOpen(false);

          console.log("Selected Product:", selected);
        }
        break;

      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  return (
    <div
      style={{
        width: "350px",
        margin: "40px auto",
        position: "relative",
        fontFamily: "Arial",
      }}
    >
      <input
        ref={inputRef}
        type="text"
        placeholder="Search products..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          outline: "none",
          fontSize: "16px",
        }}
      />

      {loading && (
        <div
          style={{
            marginTop: "8px",
            fontSize: "14px",
            color: "#666",
          }}
        >
          Loading...
        </div>
      )}

      {isOpen && filteredProducts.length > 0 && !loading && (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "8px 0 0",
            border: "1px solid #ddd",
            borderRadius: "8px",
            background: "#fff",
            maxHeight: "250px",
            overflowY: "auto",
            position: "absolute",
            width: "100%",
            zIndex: 1000,
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          }}
        >
          {filteredProducts.map((product, index) => (
            <li
              key={product.id}
              onMouseEnter={() => setHighlightedIndex(index)}
              onClick={() => {
                setQuery(product.name);
                setIsOpen(false);
              }}
              style={{
                padding: "12px",
                cursor: "pointer",
                backgroundColor:
                  highlightedIndex === index ? "#f0f0f0" : "#fff",
                borderBottom:
                  index !== filteredProducts.length - 1
                    ? "1px solid #eee"
                    : "none",
              }}
            >
              <div>{product.name}</div>
              <small style={{ color: "#666" }}>
                ₹{product.price.toFixed(2)}
              </small>
            </li>
          ))}
        </ul>
      )}

      {isOpen &&
        debouncedQuery &&
        filteredProducts.length === 0 &&
        !loading && (
          <div
            style={{
              marginTop: "8px",
              padding: "10px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            No products found
          </div>
        )}
    </div>
  );
};

export default ProductSearchBar;
