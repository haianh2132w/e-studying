import React from 'react';
import { HashRouter } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AppProvider } from './context/AppContext';
import ToastContainer from './components/common/ToastContainer';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <HashRouter>
          <ToastContainer />
          <AppRoutes />
        </HashRouter>
      </AppProvider>
    </LanguageProvider>
  );
}
