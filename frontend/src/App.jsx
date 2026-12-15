import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { apiFetch, clearTokens, getAccessToken, getRefreshToken } from './api'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CoursesPage from './pages/CoursesPage'
import CourseDetailPage from './pages/CourseDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import InstructorDashboardPage from './pages/InstructorDashboardPage'
import InstructorCoursesPage from './pages/InstructorCoursesPage'
import CourseFormPage from './pages/CourseFormPage'
import InstructorOrdersPage from './pages/InstructorOrdersPage'
import NotFoundPage from './pages/NotFoundPage'

const EMPTY_CART = { id: null, items: [], total_items: 0, total_price: 0 }

function formatCartItem(raw) {
  const price = Number(raw.course_price)
  const quantity = Number(raw.quantity)
  return {
    ...raw,
    id: Number(raw.id),
    course: Number(raw.course),
    course_price: price,
    quantity,
    subtotal: price * quantity,
  }
}

function formatCart(raw) {
  if (!raw || !Array.isArray(raw.items)) {
    return EMPTY_CART
  }
  const items = raw.items.map(formatCartItem)
  const totalItems = items.reduce((acc, row) => acc + row.quantity, 0)
  const totalPrice = items.reduce((acc, row) => acc + row.subtotal, 0)
  return {
    id: raw.id,
    items,
    total_items: totalItems,
    total_price: totalPrice,
  }
}

export default function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [cart, setCart] = useState(EMPTY_CART)

  const getCart = useCallback(async () => {
    const token = getAccessToken()
    if (!token) {
      setCart(EMPTY_CART)
      return EMPTY_CART
    }
    const res = await apiFetch('/api/cart/')
    if (!res.ok) {
      setCart(EMPTY_CART)
      return EMPTY_CART
    }
    const data = await res.json()
    const formatted = formatCart(data)
    setCart(formatted)
    return formatted
  }, [])

  const loadCurrentUser = useCallback(async () => {
    const token = getAccessToken()
    if (!token) {
      setUser(null)
      setCart(EMPTY_CART)
      setAuthReady(true)
      return null
    }

    try {
      const res = await apiFetch('/api/users/me/')
      if (!res.ok) {
        clearTokens()
        setUser(null)
        setCart(EMPTY_CART)
        setAuthReady(true)
        return null
      }
      const me = await res.json()
      setUser(me)
      await getCart()
      setAuthReady(true)
      return me
    } catch {
      setUser(null)
      setCart(EMPTY_CART)
      setAuthReady(true)
      return null
    }
  }, [getCart])

  useEffect(() => {
    loadCurrentUser()
  }, [loadCurrentUser])

  const handleLogout = async () => {
    const refresh = getRefreshToken()
    try {
      if (refresh) {
        await apiFetch('/api/users/logout/', {
          method: 'POST',
          body: JSON.stringify({ refresh }),
        })
      }
    } finally {
      clearTokens()
      setUser(null)
      setCart(EMPTY_CART)
    }
  }

  const handleAddToCart = async (courseId, quantity = 1) => {
    const res = await apiFetch('/api/cart/add/', {
      method: 'POST',
      body: JSON.stringify({ course: Number(courseId), quantity: Number(quantity) }),
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Could not add item to cart.')
    }
    return await getCart()
  }

  const handleUpdateQuantity = async (itemId, quantity) => {
    const res = await apiFetch(`/api/cart/items/${itemId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity: Number(quantity) }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.detail || 'Could not update cart item.')
    }
    return await getCart()
  }

  const handleRemoveItem = async itemId => {
    const res = await apiFetch(`/api/cart/items/${itemId}/`, {
      method: 'DELETE',
    })
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.detail || 'Could not remove cart item.')
    }
    return await getCart()
  }

  const requireAuth = element => {
    if (!authReady) return element
    if (!user) return <Navigate to="/login" replace />
    return element
  }

  const requireInstructor = element => {
    if (!authReady) return element
    if (!user) return <Navigate to="/login" replace />
    if (user.user_type !== 'instructor') return <Navigate to="/courses" replace />
    return element
  }

  return (
    <BrowserRouter>
      <Navbar user={user} cartCount={cart.total_items} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<HomePage user={user} />} />
        <Route path="/login" element={<LoginPage onAuthSuccess={loadCurrentUser} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/courses" element={<CoursesPage user={user} />} />
        <Route path="/courses/:id" element={<CourseDetailPage user={user} onAddToCart={handleAddToCart} />} />

        <Route
          path="/cart"
          element={requireAuth(
            <CartPage
              cart={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
            />,
          )}
        />
        <Route
          path="/checkout"
          element={requireAuth(<CheckoutPage cart={cart} onOrderPlaced={getCart} />)}
        />
        <Route path="/orders" element={requireAuth(<OrdersPage />)} />
        <Route path="/orders/:id" element={requireAuth(<OrderDetailPage />)} />

        <Route path="/instructor" element={requireInstructor(<InstructorDashboardPage user={user} />)} />
        <Route path="/instructor/courses" element={requireInstructor(<InstructorCoursesPage />)} />
        <Route path="/instructor/courses/new" element={requireInstructor(<CourseFormPage />)} />
        <Route path="/instructor/courses/:id/edit" element={requireInstructor(<CourseFormPage />)} />
        <Route path="/instructor/orders" element={requireInstructor(<InstructorOrdersPage />)} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
