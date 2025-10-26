// main.jxs
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Importaciones corregidas para usar el alias @/
// El alias @/ ahora apunta a la raíz del proyecto
import Layout from "@/layout";
import Dashboard from "@/pages/dashbord";
import Products from "@/pages/products";
import RecordSale from "@/pages/recordsale";
import Customers from "@/pages/customers";
import Welcome from "@/pages/Welcome"; 
import AddProduct from "@/pages/addproduct"; 
import { createPageUrl } from "@/utils";


// Importar el CSS global (Tailwind)
import '../index.css';

const queryClient = new QueryClient();

// Componente App que contiene las rutas de tu aplicación
function AppContent() {
  // Simulación del estado de bienvenida (usando localStorage para persistencia)
  const [hasCompletedWelcome, setHasCompletedWelcome] = React.useState(
    localStorage.getItem('clara_welcome_complete') === 'true'
  );

  const setCompleted = (value) => {
    localStorage.setItem('clara_welcome_complete', value ? 'true' : 'false');
    setHasCompletedWelcome(value);
  }

  return (
    <Router>
      <Routes>
        {/* Ruta de Bienvenida (sin layout) */}
        <Route 
          path={createPageUrl("Welcome")} 
          element={<Welcome setCompleted={setCompleted} />} 
        />

        {/* Redirección: Si no ha completado el Welcome, ve a Welcome */}
        {!hasCompletedWelcome && (
          <Route path="*" element={<Navigate to={createPageUrl("Welcome")} replace />} />
        )}
        
        {/* Rutas de la aplicación (con layout) */}
        <Route path={createPageUrl("Dashboard")} element={<Layout currentPageName="Dashboard"><Dashboard /></Layout>} />
        <Route path={createPageUrl("Products")} element={<Layout currentPageName="Products"><Products /></Layout>} />
        <Route path={createPageUrl("AddProduct")} element={<Layout currentPageName="AddProduct"><AddProduct /></Layout>} />
        <Route path={createPageUrl("RecordSale")} element={<Layout currentPageName="RecordSale"><RecordSale /></Layout>} />
        <Route path={createPageUrl("Customers")} element={<Layout currentPageName="Customers"><Customers /></Layout>} />
        
        {/* Ruta inicial (/) y manejo de rutas desconocidas */}
        <Route path="/" element={<Navigate to={createPageUrl("Dashboard")} replace />} />
        <Route path="*" element={<Navigate to={createPageUrl("Dashboard")} replace />} />
      </Routes>
    </Router>
  );
}

// Renderizado final de React en el DOM
// Esto inyecta AppContent dentro del div id="root" del index.html
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  </React.StrictMode>
);
