import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import PaymentModal from '../components/PaymentModal'

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useCart()
  const navigate = useNavigate()
  const [payOpen, setPayOpen] = useState(false)

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  if (cart.length === 0) return (
    <div className="text-center py-5">
      <h4>Your cart is empty</h4>
      <Link to="/" className="btn btn-primary mt-3">Continue shopping</Link>
    </div>
  )

  return (
    <div>
      <h3>Your Cart</h3>
      <div className="list-group mb-3">
        {cart.map(item => (
          <div className="list-group-item d-flex align-items-center" key={item.id}>
            <img src={item.thumbnail || item.images?.[0]} alt={item.title} style={{width:80, height:60, objectFit:'cover'}} className="me-3" />
            <div className="flex-grow-1">
              <div><strong>{item.title}</strong></div>
              <div className="text-muted">${item.price} each</div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <input type="number" className="form-control" style={{width:80}} min={1} value={item.quantity} onChange={e => updateQuantity(item.id, Math.max(1, Number(e.target.value) || 1))} />
              <div className="me-3">${(item.price * item.quantity).toFixed(2)}</div>
              <button className="btn btn-sm btn-outline-danger" onClick={() => removeFromCart(item.id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between align-items-center">
        <div>
          <h5>Subtotal: ${subtotal.toFixed(2)}</h5>
        </div>
        <div>
          <button className="btn btn-secondary me-2" onClick={() => navigate(-1)}>Continue</button>
          <button className="btn btn-primary" onClick={() => setPayOpen(true)}>Checkout</button>
        </div>
      </div>
      <PaymentModal open={payOpen} onClose={() => setPayOpen(false)} cart={cart} clearCart={() => { /* clear using context */ const stored = localStorage.getItem('cart'); try{ localStorage.removeItem('cart') }catch{}; window.location.reload() }} />
    </div>
  )
}
