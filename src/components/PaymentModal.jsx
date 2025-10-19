import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function generateOrderId(){
  return 'ORD' + Math.floor(Math.random()*900000 + 100000)
}

export default function PaymentModal({ open, onClose, cart, clearCart }){
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: user?.email || '', mobile: '', address: '', pincode: '', paymentMethod: 'card', upiId: '', card: { holder:'', number:'', exp:'', cvv:'' }, promo: '' })
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  if (!open) return null

  const total = cart.reduce((s,i) => s + i.price * i.quantity, 0)
  function applyPromo(){ if (form.promo.trim().toUpperCase()==='SAVE10') return total*0.9; return total }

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

  async function placeOrder(e){
    e.preventDefault(); setError('')
  if (!form.name) { setError('Enter full name'); return }
  if (!/^[0-9]{10}$/.test(form.mobile)) { setError('Enter a valid 10-digit mobile number'); return }
    if (!form.address) { setError('Enter address'); return }
  if (!/^[0-9]{6}$/.test(form.pincode)) { setError('Enter a valid 6-digit pincode'); return }
    if (form.paymentMethod === 'upi' && !form.upiId) { setError('Enter UPI ID'); return }
    if (form.paymentMethod === 'card' && (!form.card.number || !form.card.holder || !form.card.exp || !form.card.cvv)) { setError('Enter card details'); return }

    setProcessing(true)
    await new Promise(r=>setTimeout(r,800))
    const id = generateOrderId()
    const order = { id, items: cart, total: applyPromo(), customer: user ? { email:user.email } : { email: form.name }, address: form.address, paymentMethod: form.paymentMethod, createdAt: new Date().toISOString(), eta: new Date(Date.now()+6*24*3600*1000).toISOString().slice(0,10) }
    try{ const raw = localStorage.getItem('orders'); const orders = raw?JSON.parse(raw):[]; orders.push(order); localStorage.setItem('orders', JSON.stringify(orders)) }catch{}
    clearCart()
    setProcessing(false)
    setConfirmation(order)
  }

  return (
    <div className="order-modal">
      <div className="order-modal-card p-4" style={{maxWidth:900, width:'96%'}}>
        {!confirmation ? (
          <div className="row">
            <div className="col-md-6">
              <h5>Checkout</h5>
              {error && <div className="alert alert-danger">{error}</div>}
              <form onSubmit={placeOrder}>
                <div className="mb-2"><input className="form-control" placeholder="Full name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} /></div>
                <div className="mb-2"><input className="form-control" placeholder="Mobile" type="tel" maxLength={16} value={formatMobileDigits(form.mobile)} onChange={e=>setForm({...form, mobile:e.target.value.replace(/[^0-9]/g,'').slice(0,10)})} /></div>
                <div className="mb-2"><textarea className="form-control" placeholder="Address" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} /></div>
                <div className="d-flex gap-2 mb-2"><input className="form-control" placeholder="Pincode" type="tel" maxLength={7} value={formatPincodeDigits(form.pincode)} onChange={e=>setForm({...form, pincode:e.target.value.replace(/[^0-9]/g,'').slice(0,6)})} /><button type="button" className="btn btn-outline-secondary" onClick={()=>alert('Integrate map API to auto-detect/verify address')}>Track Address</button></div>
                <div className="mb-2 d-flex gap-2"><input className="form-control" placeholder="Promo code" value={form.promo} onChange={e=>setForm({...form, promo:e.target.value})} /><button type="button" className="btn btn-warning" onClick={()=>alert('Promo applied — new total: $'+applyPromo().toFixed(2))}>Verify</button></div>

                <div className="mb-3">
                  <div className={`payment-card ${form.paymentMethod==='card' ? 'selected' : ''}`} onClick={()=>setForm({...form, paymentMethod:'card'})}>Card (Credit/Debit)</div>
                  <div className={`payment-card mt-2 ${form.paymentMethod==='upi' ? 'selected':''}`} onClick={()=>setForm({...form, paymentMethod:'upi'})}>UPI / Wallet</div>
                  <div className={`payment-card mt-2 ${form.paymentMethod==='cod' ? 'selected':''}`} onClick={()=>setForm({...form, paymentMethod:'cod'})}>Cash on Delivery</div>
                </div>

                {form.paymentMethod==='upi' && <div className="mb-2"><input className="form-control" placeholder="UPI ID (e.g. you@upi)" value={form.upiId} onChange={e=>setForm({...form, upiId:e.target.value})} /></div>}

                {form.paymentMethod==='card' && (
                  <div className="card p-3 mb-2">
                    <input className="form-control mb-2" placeholder="Cardholder name" value={form.card.holder} onChange={e=>setForm({...form, card:{...form.card, holder:e.target.value}})} />
                    <input className="form-control mb-2" placeholder="Card number" value={form.card.number} onChange={e=>setForm({...form, card:{...form.card, number:e.target.value}})} />
                    <div className="d-flex gap-2"><input className="form-control" placeholder="MM/YY" value={form.card.exp} onChange={e=>setForm({...form, card:{...form.card, exp:e.target.value}})} /><input className="form-control" placeholder="CVV" value={form.card.cvv} onChange={e=>setForm({...form, card:{...form.card, cvv:e.target.value}})} /></div>
                  </div>
                )}

                <div className="d-flex gap-2">
                  <button className="btn btn-secondary" type="button" onClick={onClose}>Back to Cart</button>
                  <button className="btn btn-warning flex-fill" type="submit" disabled={processing}>{processing? 'Processing...': `Proceed to Pay — $${applyPromo().toFixed(2)}`}</button>
                </div>
              </form>
            </div>

            <div className="col-md-6">
              <h5>Order Summary</h5>
              <div className="card p-3">
                {cart.map(i=> (
                  <div key={i.id} className="d-flex justify-content-between mb-2 align-items-center"><div><strong>{i.title}</strong><div className="text-muted">Qty: {i.quantity}</div></div><div>${(i.price*i.quantity).toFixed(2)}</div></div>
                ))}
                <hr />
                <div className="d-flex justify-content-between"><div>Total</div><div><strong>${applyPromo().toFixed(2)}</strong></div></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div style={{fontSize:40,color:'#28a745'}}>✔</div>
            <h4>Order Placed!</h4>
            <p>Order ID: <strong>{confirmation.id}</strong></p>
            <p>ETA: {confirmation.eta}</p>
            <div className="d-flex gap-2 justify-content-center mt-3"><button className="btn btn-primary" onClick={()=>{ setConfirmation(null); onClose(); navigate('/orders') }}>View Orders</button><button className="btn btn-outline-secondary" onClick={()=>{ setConfirmation(null); onClose(); navigate('/') }}>Continue Shopping</button></div>
          </div>
        )}
      </div>
    </div>
  )
}
