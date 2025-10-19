import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function OrderHistory(){
  const { user } = useAuth()
  const [orders, setOrders] = useState([])

  useEffect(()=>{
    try{ const raw = localStorage.getItem('orders'); const all = raw?JSON.parse(raw):[]; if (user) setOrders(all.filter(o=>o.customer?.email === user.email)); else setOrders(all) }catch{ setOrders([]) }
  }, [user])

  if (!orders.length) return <div className="text-center py-5"><h4>No orders yet</h4></div>

  return (
    <div>
      <h3>Your Orders</h3>
      <div className="row g-3">
        {orders.map(o => (
          <div className="col-md-6" key={o.id}>
            <div className="card p-3">
              <div className="d-flex justify-content-between"><div><strong>{o.id}</strong><div className="text-muted">{new Date(o.createdAt).toLocaleString()}</div></div><div><strong>${o.total.toFixed(2)}</strong></div></div>
              <div className="mt-2">
                {o.items.map(i => (<div key={i.id} className="d-flex justify-content-between"><div>{i.title} <small className="text-muted">x{i.quantity}</small></div><div>${(i.price*i.quantity).toFixed(2)}</div></div>))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
