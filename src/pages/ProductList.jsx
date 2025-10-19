import React, { useEffect, useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'

export default function ProductList({ filters = {} }) {
  const [products, setProducts] = useState([])
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState([])
  const { addToCart } = useCart()

  useEffect(() => {
    fetch('https://dummyjson.com/products?limit=100')
      .then(r => r.json())
      .then(data => {
        setProducts(data.products)
      })

    // Categories endpoint may return either an array of strings or an array of objects
    fetch('https://dummyjson.com/products/categories')
      .then(r => r.json())
      .then(data => {
        if (!Array.isArray(data)) return setCategories([])
        setCategories(data)
      })
  }, [])

  const filtered = useMemo(() => {
    let out = products.filter(p => {
      const matchesQ = q.trim() === '' || p.title.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase())
      const matchesCat = category === '' || p.category === category
      return matchesQ && matchesCat
    })

    // apply external filters (from FilterPanel)
    if (filters) {
      const { minPrice = 0, maxPrice = Infinity, categories: cats = [], inStockOnly, discountOnly, sortBy } = filters
      out = out.filter(p => p.price >= minPrice && p.price <= maxPrice)
      if (cats && cats.length) out = out.filter(p => cats.includes(p.category))
      if (inStockOnly) out = out.filter(p => p.stock == null ? true : p.stock > 0)
      if (discountOnly) out = out.filter(p => p.discountPercentage && p.discountPercentage > 0)

      if (sortBy === 'low') out = out.sort((a,b) => a.price - b.price)
      if (sortBy === 'high') out = out.sort((a,b) => b.price - a.price)
      if (sortBy === 'newest') out = out.sort((a,b) => (b.id||0) - (a.id||0))
    }

    return out
  }, [products, q, category, filters])

  return (
    <div>
      <div className="row mb-3">
        <div className="col-md-6">
          <input className="form-control" placeholder="Search products..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="col-md-4">
          <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {(() => {
              // Render categories safely whether they're strings or objects and avoid duplicate keys
              const seen = new Set()
              return categories.map((c) => {
                const value = typeof c === 'string' ? c : (c.slug ?? c.name ?? c.id ?? JSON.stringify(c))
                const label = typeof c === 'string' ? c : (c.name ?? c.title ?? c.slug ?? JSON.stringify(c))
                if (seen.has(value)) return null
                seen.add(value)
                return <option key={value} value={value}>{label}</option>
              })
            })()}
          </select>
        </div>
      </div>

      <div className="row g-3">
        {filtered.map(p => (
          <div className="col-sm-6 col-md-4 col-lg-3" key={p.id}>
            <ProductCard product={p} onAdd={(prod) => addToCart(prod, 1)} />
          </div>
        ))}
      </div>
    </div>
  )
}
