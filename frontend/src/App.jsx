import React from 'react';
import { HashRouter } from 'react-router-dom';
<<<<<<< HEAD
import { LanguageProvider } from './context/LanguageContext';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { AppProvider } from './context/AppContext';
import ToastContainer from './components/common/ToastContainer';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
<<<<<<< HEAD
    <LanguageProvider>
      <AppProvider>
        <HashRouter>
          <ToastContainer />
          <AppRoutes />
        </HashRouter>
      </AppProvider>
    </LanguageProvider>
=======
    <AppProvider>
      <HashRouter>
        <ToastContainer />
        <AppRoutes />
      </HashRouter>
    </AppProvider>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}
