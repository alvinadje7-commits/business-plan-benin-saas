import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App.tsx'
import AzuleApp from './app/azule/AzuleApp.tsx'
import './index.css'

const isAzule = window.location.pathname.startsWith('/azule');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isAzule ? <AzuleApp /> : <App />}
  </React.StrictMode>
)
