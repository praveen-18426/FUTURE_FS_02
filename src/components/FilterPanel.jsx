import React, { useEffect, useState } from 'react'

export default function FilterPanel({ open, onClose, categories = [], onApply, initial = {}, onClear }){
  const [minPrice, setMinPrice] = useState(initial.minPrice ?? 0)
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice ?? 1000)
  const [selectedCats, setSelectedCats] = useState(new Set(initial.categories || []))
  const [sortBy, setSortBy] = useState(initial.sortBy || '')
  const [inStockOnly, setInStockOnly] = useState(initial.inStockOnly || false)
  const [discountOnly, setDiscountOnly] = useState(initial.discountOnly || false)

  useEffect(()=>{
    if (!open) return
    // reset when opened
    setMinPrice(initial.minPrice ?? 0)
    setMaxPrice(initial.maxPrice ?? 1000)
    setSelectedCats(new Set(initial.categories || []))
    setSortBy(initial.sortBy || '')
    setInStockOnly(initial.inStockOnly || false)
    setDiscountOnly(initial.discountOnly || false)
  }, [open])

  function toggleCat(c){
    const s = new Set(selectedCats)
    if (s.has(c)) s.delete(c); else s.add(c)
    setSelectedCats(s)
  }

  function handleApply(){
    onApply({ minPrice:Number(minPrice), maxPrice:Number(maxPrice), categories: Array.from(selectedCats), sortBy, inStockOnly, discountOnly })
    onClose()
  }

  function handleClear(){
    setMinPrice(0); setMaxPrice(1000); setSelectedCats(new Set()); setSortBy(''); setInStockOnly(false); setDiscountOnly(false)
    if (typeof onClear === 'function') onClear()
  }

  return (
    <div className={`filter-panel ${open ? 'open' : ''}`}>
      <div className="filter-panel-inner">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="m-0 filter-title">Filters</h5>
          <div>
            <button className="btn btn-sm btn-outline-danger me-2" onClick={handleClear}>Remove</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="mb-3">
          <h6 className="filter-heading">Price range</h6>
          <div className="d-flex gap-2 align-items-center">
            <input type="number" className="form-control" value={minPrice} onChange={e=>setMinPrice(e.target.value)} />
            <div>—</div>
            <input type="number" className="form-control" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} />
          </div>
        </div>

        <div className="mb-3">
          <h6 className="filter-heading">Categories</h6>
          <div style={{maxHeight:180, overflowY:'auto'}}>
            {categories.map(c => (
              <div className="form-check" key={typeof c === 'string' ? c : (c.slug ?? c.name ?? JSON.stringify(c))}>
                <input className="form-check-input" type="checkbox" id={`cat-${c}`} checked={selectedCats.has(typeof c === 'string' ? c : (c.slug ?? c.name))} onChange={()=>toggleCat(typeof c === 'string' ? c : (c.slug ?? c.name ?? c.id))} />
                <label className="form-check-label filter-label" htmlFor={`cat-${c}`}>{typeof c === 'string' ? c : (c.name ?? c.title ?? c.slug)}</label>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <h6 className="filter-heading">Sort by</h6>
          <select className="form-select" value={sortBy} onChange={e=>setSortBy(e.target.value)}>
            <option value="">Default</option>
            <option value="newest">Newest</option>
            <option value="low">Lowest price</option>
            <option value="high">Highest price</option>
          </select>
        </div>

        <div className="mb-3">
          <div className="form-check">
            <input className="form-check-input" type="checkbox" id="instock" checked={inStockOnly} onChange={e=>setInStockOnly(e.target.checked)} />
            <label className="form-check-label filter-label" htmlFor="instock">In stock only</label>
          </div>
          <div className="form-check mt-2">
            <input className="form-check-input" type="checkbox" id="discount" checked={discountOnly} onChange={e=>setDiscountOnly(e.target.checked)} />
            <label className="form-check-label filter-label" htmlFor="discount">Discount offers</label>
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button className="btn btn-primary flex-fill" onClick={handleApply}>Apply</button>
          <button className="btn btn-outline-secondary" onClick={handleClear}>Clear</button>
        </div>
      </div>
    </div>
  )
}
