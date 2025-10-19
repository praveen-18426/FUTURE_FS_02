import React, { useState } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'
import CartPage from './pages/Cart'
import Checkout from './pages/Checkout'
import SignIn from './pages/SignIn'
import OrderHistory from './pages/OrderHistory'
import FilterPanel from './components/FilterPanel'
import { useCart } from './context/CartContext'
import { useAuth } from './context/AuthContext'

export default function App() {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({})
  const { cart } = useCart()
  const { user, signOut } = useAuth()
  const totalCount = cart.reduce((s, i) => s + i.quantity, 0)

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <div className="container">
          <button className="btn btn-link me-2" onClick={() => setFiltersOpen(true)} aria-label="Open filters">☰</button>
          <Link className="navbar-brand" to="/">MiniShop</Link>
          <div className="collapse navbar-collapse">
            <ul className="navbar-nav me-auto">
              <li className="nav-item"><Link className="nav-link" to="/">Products</Link></li>
            </ul>
            <ul className="navbar-nav">
              <li className="nav-item me-3">
                <Link className="nav-link" to="/cart">Cart ({totalCount})</Link>
              </li>
              <li className="nav-item">
                {user ? (
                  <>
                    <Link className="nav-link" to="/orders">Orders</Link>
                    <span className="nav-link">{user.email}</span>
                    <button className="btn btn-link nav-link" onClick={signOut}>Sign out</button>
                  </>
                ) : (
                  <Link className="nav-link" to="/signin">Sign in</Link>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container my-4">
        <FilterPanel open={filtersOpen} onClose={() => setFiltersOpen(false)} onApply={(f)=>setFilters(f)} />
        <Routes>
          <Route path="/" element={<ProductList filters={filters} />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/checkout" element={<Checkout />} />
        </Routes>
      </div>

      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-row">
            <div className="footer-center">
              <h6>Quick Links</h6>
              <a className="footer-link" href="/">Home</a>
              <a className="footer-link" href="/orders">Orders</a>
              <a className="footer-link" href="/cart">Cart</a>
              <a className="footer-link" href="/signin">Sign in</a>
            </div>

            <div className="footer-right socials">
              <span className="follow-us">Follow us</span>
              <a href="#" aria-label="Instagram" className="social-link">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M17.5 6.5h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </a>
              <a href="#" aria-label="Facebook" className="social-link">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M18 2h-3a4 4 0 0 0-4 4v3H8v4h3v8h4v-8h3l1-4h-4V6a1 1 0 0 1 1-1h2V2z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </a>
              <a href="#" aria-label="Twitter" className="social-link">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53A4.48 4.48 0 0 0 22.43 1s-1.9 1.06-3.77 1.55A4.48 4.48 0 0 0 12 5.8v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </a>
            </div>
          </div>

          <div className="footer-row copyright-row">
            <div className="left-bottom">
              <div>© {new Date().getFullYear()} MiniShop. All rights reserved.</div>
              <div className="contact-block">
                <button className="btn btn-outline-dark btn-sm contact-btn" onClick={() => window.location.href = 'mailto:contact@example.com'}>Contact us</button>
              </div>
            </div>

            <div className="footer-right" />
          </div>
        </div>
      </footer>
    </div>
  )
}
