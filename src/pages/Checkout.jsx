import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function generateOrderId(){
  return 'ORD' + Math.floor(Math.random()*900000 + 100000)
}

export default function Checkout() {
  const { cart, clearCart } = useCart()
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', mobile: '', address: '', pincode: '', promo: '', paymentMethod: 'card', upiId: '', card: {holder:'', number:'', exp:'', cvv:''} })
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const navigate = useNavigate()

  const total = cart.reduce((s,i) => s + i.price * i.quantity, 0)

  function formatMobileDigits(digits){
    const s = (digits||'').replace(/\D/g,'').slice(0,10)
    if (!s) return ''
    if (s.length <=3) return s
    if (s.length <=6) return `(${s.slice(0,3)}) ${s.slice(3)}`
    return `(${s.slice(0,3)}) ${s.slice(3,6)}-${s.slice(6,10)}`
  }

  function formatPincodeDigits(digits){
    const s = (digits||'').replace(/\D/g,'').slice(0,6)
    if (!s) return ''
    if (s.length <=3) return s
    return `${s.slice(0,3)} ${s.slice(3,6)}`
  }

  function applyPromo(){
    // Simple promo mock: SAVE10 gives 10% off
    if (form.promo.trim().toUpperCase() === 'SAVE10'){
      return total * 0.9
    }
    return total
  }

  async function placeOrder(e){
    e.preventDefault()
    setError('')
  if (!form.name) { setError('Please enter full name'); return }
  // Validate 10-digit mobile
  if (!/^[0-9]{10}$/.test(form.mobile)) { setError('Please enter a valid 10-digit mobile number'); return }
  if (!form.address) { setError('Please enter shipping address'); return }
  // Validate 6-digit pincode
  if (!/^[0-9]{6}$/.test(form.pincode)) { setError('Please enter a valid 6-digit pincode'); return }
  if (form.paymentMethod === 'upi' && !form.upiId) { setError('Please enter your UPI ID'); return }
  if ((form.paymentMethod === 'card') && (!form.card.number || !form.card.holder || !form.card.exp || !form.card.cvv)) { setError('Please fill card details'); return }

    setProcessing(true)
    // simulate payment delay
    await new Promise(r => setTimeout(r, 900))

    const orderId = generateOrderId()
    const finalTotal = applyPromo()
    const order = {
      id: orderId,
      items: cart,
      total: finalTotal,
      customer: user ? { email: user.email } : { email: form.email },
      address: form.address,
      paymentMethod: form.paymentMethod,
      createdAt: new Date().toISOString(),
      eta: new Date(Date.now() + 7*24*3600*1000).toISOString().slice(0,10)
    }

    try{
      const raw = localStorage.getItem('orders')
      const orders = raw ? JSON.parse(raw) : []
      orders.push(order)
      localStorage.setItem('orders', JSON.stringify(orders))
    }catch{}

    clearCart()
    setProcessing(false)
    setConfirmation(order)
  }

  if ((cart.length === 0) && !confirmation) return (
    <div className="text-center py-5">
      <h4>Your cart is empty</h4>
      <button className="btn btn-primary mt-3" onClick={() => navigate('/')}>Shop now</button>
    </div>
  )

  return (
    <div className="row">
      <div className="col-md-6">
        <h4>Checkout</h4>
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={placeOrder}>
          <div className="mb-3">
            <label className="form-label">Full name</label>
            <input className="form-control" placeholder="Full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div className="mb-3">
            <label className="form-label">Mobile number</label>
            <input className="form-control" placeholder="Mobile number" type="tel" maxLength={16} value={formatMobileDigits(form.mobile)} onChange={e => setForm({...form, mobile: e.target.value.replace(/[^0-9]/g,'').slice(0,10)})} />
          </div>
          <div className="mb-3">
            <label className="form-label">Shipping Address</label>
            <textarea className="form-control" placeholder="Enter your shipping address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
          </div>
          <div className="row mb-3">
            <div className="col"><input className="form-control" placeholder="Pincode" type="tel" maxLength={7} value={formatPincodeDigits(form.pincode)} onChange={e => setForm({...form, pincode: e.target.value.replace(/[^0-9]/g,'').slice(0,6)})} /></div>
            <div className="col-auto"><button type="button" className="btn btn-outline-secondary" onClick={()=>alert('Track Address: integrate map API to detect/verify address')}>Track Address</button></div>
          </div>

          <div className="mb-3 d-flex gap-2 align-items-center">
            <input className="form-control" placeholder="Enter code (e.g. SAVE10)" value={form.promo} onChange={e => setForm({...form, promo: e.target.value})} />
            <button type="button" className="btn btn-warning" onClick={() => { const newTotal = applyPromo(); alert('Promo applied — new total: $' + newTotal.toFixed(2)) }}>Verify</button>
          </div>

          <div className="mb-3">
            <label className="form-label">Payment Method</label>
            <div className="d-flex gap-2">
              <div className={`payment-card ${form.paymentMethod==='card' ? 'selected' : ''}`} onClick={()=>setForm({...form, paymentMethod:'card'})} style={{minWidth:120}}>
                <div>Credit / Debit Card</div>
              </div>
              <div className={`payment-card ${form.paymentMethod==='cod' ? 'selected' : ''}`} onClick={()=>setForm({...form, paymentMethod:'cod'})} style={{minWidth:120}}>
                <div>Cash on Delivery</div>
              </div>
              <div className={`payment-card ${form.paymentMethod==='upi' ? 'selected' : ''}`} onClick={()=>setForm({...form, paymentMethod:'upi'})} style={{minWidth:120}}>
                <div>UPI / Wallet</div>
              </div>
            </div>
          </div>

          {form.paymentMethod === 'upi' && (
            <div className="mb-3">
              <input className="form-control" placeholder="Enter your UPI ID" value={form.upiId} onChange={e => setForm({...form, upiId: e.target.value})} />
            </div>
          )}

          {form.paymentMethod === 'card' && (
            <div className="mb-3 card p-3">
              <div className="mb-2"><input className="form-control" placeholder="Cardholder name" value={form.card.holder} onChange={e => setForm({...form, card:{...form.card, holder:e.target.value}})} /></div>
              <div className="mb-2"><input className="form-control" placeholder="Card number" value={form.card.number} onChange={e => setForm({...form, card:{...form.card, number:e.target.value}})} /></div>
              <div className="d-flex gap-2">
                <input className="form-control" placeholder="MM/YY" value={form.card.exp} onChange={e => setForm({...form, card:{...form.card, exp:e.target.value}})} />
                <input className="form-control" placeholder="CVV" value={form.card.cvv} onChange={e => setForm({...form, card:{...form.card, cvv:e.target.value}})} />
              </div>
            </div>
          )}

          <div className="mb-3">
            <button className="btn btn-lg btn-warning w-100" type="submit" disabled={processing}>{processing ? 'Placing order...' : `Place Order — $${applyPromo().toFixed(2)}`}</button>
          </div>
        </form>
      </div>

      <div className="col-md-6">
        <div className="card p-3">
          <h5 className="mb-3">Order Summary</h5>
          <ul className="list-group mb-3">
            {cart.map(i => (
              <li className="list-group-item d-flex justify-content-between align-items-center" key={i.id}>
                <div>
                  <div><strong>{i.title}</strong></div>
                  <div className="text-muted">Qty: {i.quantity}</div>
                </div>
                <div className="text-primary">${(i.price * i.quantity).toFixed(2)}</div>
              </li>
            ))}
          </ul>
          <div className="d-flex justify-content-between"><div>Subtotal</div><div>${total.toFixed(2)}</div></div>
          <div className="d-flex justify-content-between text-muted"><div>Taxes (8%)</div><div>${(total*0.08).toFixed(2)}</div></div>
          <hr />
          <div className="d-flex justify-content-between"><strong>Total</strong><strong>${applyPromo().toFixed(2)}</strong></div>
        </div>
      </div>

      {/* Confirmation modal */}
      {confirmation && (
        <div className="order-modal">
          <div className="order-modal-card p-4 text-center">
            <div style={{fontSize:40,color:'#28a745'}}>✔</div>
            <h4>Order Placed!</h4>
            <p>Order ID: <strong>{confirmation.id}</strong></p>
            <p>Estimated Delivery: {confirmation.eta}</p>
            <p className="text-muted">You will be redirected to the home page shortly.</p>
            <button className="btn btn-primary" onClick={() => { setConfirmation(null); navigate('/') }}>Continue</button>
          </div>
        </div>
      )}
    </div>
  )
}
