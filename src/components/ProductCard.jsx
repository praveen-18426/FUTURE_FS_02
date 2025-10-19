import React from 'react'
import { Link } from 'react-router-dom'

export default function ProductCard({ product, onAdd }) {
  return (
    <div className="card h-100 product-card">
      <img src={product.thumbnail || product.images?.[0]} className="card-img-top product-img" alt={product.title} />
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{product.title}</h5>
        <p className="card-text text-truncate">{product.description}</p>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <div className="price">${product.price}</div>
          <div>
            <Link className="btn btn-sm btn-outline-primary me-2" to={`/product/${product.id}`}>View</Link>
            <button className="btn btn-sm btn-primary" onClick={() => onAdd(product)}>Add</button>
          </div>
        </div>
      </div>
    </div>
  )
}
