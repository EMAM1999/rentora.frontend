import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './assets/styles/global.css'

// Remove loading spinner when app mounts
const loadingElement = document.querySelector('.loading-spinner');
if (loadingElement) {
    loadingElement.style.opacity = '0';
    setTimeout(() => {
        loadingElement.remove();
    }, 500); // Match this with your CSS transition time
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)