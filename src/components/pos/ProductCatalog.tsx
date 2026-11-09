'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Input, Tag } from 'antd';
import { ProductDTO, ProductUnitDTO } from '@/types';
import { formatTL } from '@/utils/formatCurrency';

interface ProductCatalogProps {
  onAddToCart: (product: ProductDTO, unit?: ProductUnitDTO) => void;
}

export function ProductCatalog({ onAddToCart }: ProductCatalogProps) {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const searchInputRef = useRef<any>(null);

  const fetchProducts = async (query = '', cat = 'all') => {
    try {
      setLoading(true);
      const res = await fetch(`/api/pos/products?q=${encodeURIComponent(query)}&categoryId=${cat}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        if (data.categories) setCategories(data.categories);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  // Shortcut F2 focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleBarcodeSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      // Find exact barcode match
      const exactMatch = products.find(
        (p) => p.barcode === searchQuery.trim() || p.sku === searchQuery.trim()
      );
      if (exactMatch) {
        onAddToCart(exactMatch);
        setSearchQuery('');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Search & Barcode Input */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          backgroundColor: 'var(--color-surface-container-lowest)',
          padding: '12px',
          borderRadius: '12px',
          border: '1px solid var(--color-surface-container)',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '8px',
            backgroundColor: 'rgba(0, 105, 72, 0.1)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>
            barcode_scanner
          </span>
        </div>
        <div style={{ flex: 1, position: 'relative' }}>
          <Input
            ref={searchInputRef}
            placeholder="امسح الباركود الآن أو اكتب اسم السلعة... (F2)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleBarcodeSubmit}
            size="large"
            allowClear
            suffix={
              <span
                style={{
                  backgroundColor: 'var(--color-surface-container-high)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                }}
              >
                F2
              </span>
            }
          />
        </div>
      </div>

      {/* Category Pills */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '4px',
          userSelect: 'none',
        }}
      >
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          style={{
            padding: '8px 18px',
            borderRadius: '9999px',
            border: 'none',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: selectedCategory === 'all' ? 'var(--color-primary)' : 'var(--color-surface-container-lowest)',
            color: selectedCategory === 'all' ? '#ffffff' : 'var(--color-on-surface)',
            boxShadow: 'var(--shadow-sm)',
            transition: 'all 0.2s',
          }}
        >
          الكل
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            style={{
              padding: '8px 18px',
              borderRadius: '9999px',
              border: 'none',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              backgroundColor: selectedCategory === cat.id ? 'var(--color-primary)' : 'var(--color-surface-container-lowest)',
              color: selectedCategory === cat.id ? '#ffffff' : 'var(--color-on-surface)',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.2s',
            }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '14px',
        }}
      >
        {products.map((product) => {
          const isOutOfStock = product.shopStock <= 0;
          return (
            <div
              key={product.id}
              onClick={() => !isOutOfStock && onAddToCart(product)}
              style={{
                backgroundColor: 'var(--color-surface-container-lowest)',
                borderRadius: '12px',
                padding: '14px',
                border: '1px solid var(--color-surface-container)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                opacity: isOutOfStock ? 0.6 : 1,
                boxShadow: 'var(--shadow-sm)',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
                    {product.categoryName}
                  </span>
                  <Tag color={product.shopStock > 5 ? 'success' : product.shopStock > 0 ? 'warning' : 'error'}>
                    {product.shopStock > 0 ? `${product.shopStock} بالمحل` : 'نفد'}
                  </Tag>
                </div>

                <h3 style={{ fontSize: '15px', fontWeight: 600, margin: '0 0 6px 0', lineHeight: 1.3 }}>
                  {product.name}
                </h3>

                {product.barcode && (
                  <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--color-on-surface-variant)' }}>
                    {product.barcode}
                  </span>
                )}
              </div>

              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--color-surface-container-low)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {formatTL(product.retailPrice)}
                </span>
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: '20px', color: 'var(--color-primary)' }}
                >
                  add_circle
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
