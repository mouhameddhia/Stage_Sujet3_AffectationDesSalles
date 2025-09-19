import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import ApprobationsPage from './pages/ApprobationsPage';
import MesDemandesPage from './pages/MesDemandesPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import SallesManagementPage from './pages/SallesManagementPage';
import NotFoundPage from './pages/NotFoundPage';
// Nouvelles pages pour la gestion des salles
import ClassesPage from './pages/ClassesPage';
import MatieresPage from './pages/MatieresPage';
import HorairesPage from './pages/HorairesPage';
import AffectationsSallesPage from './pages/AffectationsSallesPage';
import OptimisationPage from './pages/OptimisationPage';
import StatistiquesPage from './pages/StatistiquesPage';
import EmploiDuTempsPage from './pages/EmploiDuTempsPage';
import GestionEntitesPage from './pages/GestionEntitesPage';
import GestionClassesMatieresPage from './pages/GestionClassesMatieresPage';
import './utils/testIntelligentSystem'; // Load test functions globally
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Routes publiques */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            
            {/* Routes protégées avec Layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout>
                    <HomePage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            
            <Route
              path="/approbations"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <ApprobationsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/mes-demandes"
              element={
                <ProtectedRoute>
                  <Layout>
                    <MesDemandesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/profil"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProfilePage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/modifier-profil"
              element={
                <ProtectedRoute>
                  <Layout>
                    <EditProfilePage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/salles"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <SallesManagementPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            
            {/* Nouvelles routes pour la gestion des salles */}
            <Route
              path="/classes"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <ClassesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/matieres"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <MatieresPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/horaires"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <HorairesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/affectations-salles"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <AffectationsSallesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/optimisation"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <OptimisationPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/statistiques"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <StatistiquesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/emploi-du-temps"
              element={
                <ProtectedRoute>
                  <Layout>
                    <EmploiDuTempsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route 
              path="/gestion-entites" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <GestionEntitesPage />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/gestion-classes-matieres" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <Layout>
                    <GestionClassesMatieresPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            
            {/* Route 404 */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
