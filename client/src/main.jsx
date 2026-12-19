import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// 1. Locate the physical HTML element in index.html with id="root"
const rootElement = document.getElementById('root');

// 2. Initialize a React root container at that physical DOM node
const root = ReactDOM.createRoot(rootElement);

// 3. Render the top-level App component inside that container
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
