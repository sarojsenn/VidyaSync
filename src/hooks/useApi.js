import { useState, useCallback } from 'react'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api'

export const useApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (endpoint, options = {}) => {
    setLoading(true)
    setError(null)

    try {
      const url = `${API_BASE_URL}${endpoint}`
      const config = {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      }

      // Add auth token if user is logged in
      const savedUser = localStorage.getItem('vidyaSync_user')
      if (savedUser) {
        const user = JSON.parse(savedUser)
        config.headers.Authorization = `Bearer ${user.token}`
      }

      const response = await fetch(url, config)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Convenience methods
  const get = useCallback((endpoint) => request(endpoint), [request])
  
  const post = useCallback((endpoint, data) => 
    request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    }), [request])
  
  const put = useCallback((endpoint, data) => 
    request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    }), [request])
  
  const del = useCallback((endpoint) => 
    request(endpoint, {
      method: 'DELETE'
    }), [request])

  return {
    loading,
    error,
    request,
    get,
    post,
    put,
    delete: del
  }
}