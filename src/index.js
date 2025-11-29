/**
 * React Application Entry Point
 * 
 * This file initializes the React app and renders it to the DOM
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
