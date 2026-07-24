import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Provider makes the single Redux store available to every component */}
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
