import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SignIn(){
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e){
    e.preventDefault()
    setError('')
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      setError('Please enter a valid email')
      return
    }
    signIn(email)
    navigate('/')
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <h3>Sign in</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input className="form-control" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <button className="btn btn-primary" type="submit">Sign in with email</button>
        </form>
      </div>
    </div>
  )
}
