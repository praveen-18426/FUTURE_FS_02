import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const { addToCart } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`https://dummyjson.com/products/${id}`)
      .then(r => r.json())
      .then(setProduct)
  }, [id])

  if (!product) return <div>Loading...</div>

  return (
    <div className="row">
      <div className="col-md-6">
        <img src={product.images?.[0]} alt={product.title} className="img-fluid rounded" />
      </div>
      <div className="col-md-6">
        <h2>{product.title}</h2>
        <p className="text-muted">{product.brand} — {product.category}</p>
        <p>{product.description}</p>
        <h4>${product.price}</h4>
        <div className="d-flex gap-2">
          <button className="btn btn-primary" onClick={() => { addToCart(product, 1); navigate('/cart') }}>Add & Go to Cart</button>
          <button className="btn btn-outline-secondary" onClick={() => addToCart(product, 1)}>Add</button>
        </div>
      </div>
    </div>
  )
}
