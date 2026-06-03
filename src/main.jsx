// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'
// import { ThemeProvider } from '@mui/material'
// import theme from './themes/theme.js'

// createRoot(document.getElementById('root')).render(
//   <ThemeProvider theme={theme}>
//   <StrictMode>
//     <App />
//   </StrictMode>
//   </ThemeProvider>,
// )


import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material';
import theme from './themes/theme';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
  <ThemeProvider theme={theme}>
    <App />
  </ThemeProvider>
  </BrowserRouter>
);
