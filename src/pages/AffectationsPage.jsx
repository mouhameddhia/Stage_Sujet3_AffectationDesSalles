import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper
} from '@mui/material';
import affectationService from '../services/affectationService';
import AffectationTableView from '../components/affectations/AffectationTableView';
import AffectationCalendar from '../components/affectations/AffectationCalendar';
import ViewSelector from '../components/affectations/ViewSelector';

const AffectationsPage = () => {
  const [view, setView] = useState('table');
  const [affectations, setAffectations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load affectations
  const loadAffectations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await affectationService.getAllAffectations();
      setAffectations(data);
    } catch (err) {
      setError('Erreur lors du chargement des affectations: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle view change
  const handleViewChange = (newView) => {
    setView(newView);
  };

  // Load data on component mount
  useEffect(() => {
    loadAffectations();
  }, []);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 1 }}>
          Gestion des Affectations
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gérez les affectations de salles et visualisez les plannings
        </Typography>
      </Box>

      {/* View Selector */}
      <Paper sx={{ mb: 3, p: 2 }}>
        <ViewSelector 
          currentView={view} 
          onViewChange={handleViewChange} 
        />
      </Paper>

      {/* Content based on selected view */}
      {view === 'table' && (
        <AffectationTableView 
          affectations={affectations}
          loading={loading}
          error={error}
          onRefresh={loadAffectations}
        />
      )}

      {view === 'calendar' && (
        <AffectationCalendar 
          affectations={affectations}
          loading={loading}
          error={error}
          onRefresh={loadAffectations}
        />
      )}

    </Box>
  );
};

export default AffectationsPage;
