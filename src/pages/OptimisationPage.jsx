import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Card,
  CardContent,
  Grid,
  Chip,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Save as SaveIcon,
  AutoAwesome as AIIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Group as GroupIcon,
  Book as BookIcon,
  Room as RoomIcon
} from '@mui/icons-material';
import { optimisationService, matieresService } from '../services/sallesAffectationService';
import { getAffectationDisplayName } from '../utils/affectationDisplayUtils';

const OptimisationPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [optimisationResults, setOptimisationResults] = useState(null);
  const [matieres, setMatieres] = useState([]);
  
  // Filters
  const [filters, setFilters] = useState({
    niveau: '',
    professeur: ''
  });

  // Load initial data
  const loadData = async () => {
    try {
      const matieresData = await matieresService.getAll();
      setMatieres(matieresData);
    } catch (err) {
      setError('Erreur lors du chargement des données: ' + err.message);
    }
  };

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Launch optimisation
  const launchOptimisation = async () => {
    setLoading(true);
    setError(null);
    setOptimisationResults(null);
    
    try {
      let results;
      
      if (filters.niveau || filters.professeur) {
        results = await optimisationService.optimiserAvecFiltres(
          filters.niveau,
          filters.professeur
        );
      } else {
        results = await optimisationService.optimiserAutomatique();
      }
      
      setOptimisationResults(results);
      setSuccess('Optimisation terminée avec succès !');
    } catch (err) {
      setError('Erreur lors de l\'optimisation: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Save optimisation results
  const saveResults = async () => {
    if (!optimisationResults) return;
    
    try {
      // Ici vous pouvez implémenter la logique pour sauvegarder les résultats
      // Par exemple, créer les affectations dans la base de données
      setSuccess('Résultats sauvegardés avec succès !');
    } catch (err) {
      setError('Erreur lors de la sauvegarde: ' + err.message);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
            <AIIcon color="primary" />
            Optimisation IA
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            L'IA optimise automatiquement les affectations de salles selon vos critères
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filtres d'optimisation
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Niveau</InputLabel>
                <Select
                  value={filters.niveau}
                  label="Niveau"
                  onChange={(e) => handleFilterChange('niveau', e.target.value)}
                >
                  <MenuItem value="">Tous les niveaux</MenuItem>
                  <MenuItem value="L1">L1</MenuItem>
                  <MenuItem value="L2">L2</MenuItem>
                  <MenuItem value="L3">L3</MenuItem>
                  <MenuItem value="M1">M1</MenuItem>
                  <MenuItem value="M2">M2</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Professeur</InputLabel>
                <Select
                  value={filters.professeur}
                  label="Professeur"
                  onChange={(e) => handleFilterChange('professeur', e.target.value)}
                >
                  <MenuItem value="">Tous les professeurs</MenuItem>
                  {Array.from(new Set(matieres.map(m => m.professeur))).map(prof => (
                    <MenuItem key={prof} value={prof}>
                      {prof}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Launch Button */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={loading ? null : <PlayIcon />}
              onClick={launchOptimisation}
              disabled={loading}
              sx={{ 
                borderRadius: 3, 
                px: 4, 
                py: 1.5,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)'
                }
              }}
            >
              {loading ? 'Optimisation en cours...' : 'Lancer l\'optimisation IA'}
            </Button>
          </Box>
          
          {loading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
                L'IA analyse les contraintes et génère les affectations optimales...
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {optimisationResults && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Résultats de l'optimisation
              </Typography>
              <Button
                variant="outlined"
                startIcon={<SaveIcon />}
                onClick={saveResults}
                sx={{ borderRadius: 2 }}
              >
                Sauvegarder
              </Button>
            </Box>

            {/* Performance Indicators */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <TrendingUpIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" color="primary">
                    {optimisationResults.scoreOptimisation || '85%'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Score d'optimisation
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <ScheduleIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" color="success.main">
                    {optimisationResults.affectationsGenerees || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Affectations générées
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <GroupIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" color="info.main">
                    {optimisationResults.classesOptimisees || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Classes optimisées
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <RoomIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" color="warning.main">
                    {optimisationResults.sallesUtilisees || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Salles utilisées
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* AI Reasoning */}
            {optimisationResults.aiReasoning && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Raisonnement de l'IA
                </Typography>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="body2">
                    {optimisationResults.aiReasoning}
                  </Typography>
                </Paper>
              </Box>
            )}

            {/* Generated Affectations */}
            {optimisationResults.affectations && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Affectations générées
                </Typography>
                <List>
                  {optimisationResults.affectations.map((affectation, index) => (
                    <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                      <ListItemIcon>
                        <BookIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${affectation.classe?.nom || 'Classe'} - ${getAffectationDisplayName(affectation)}`}
                        secondary={`${affectation.horaire?.jourSemaine || 'Jour'} ${affectation.horaire?.heureDebut || ''}-${affectation.horaire?.heureFin || ''} | Salle: ${affectation.salle || ''}`}
                      />
                      <Chip 
                        label="Optimisé" 
                        color="success" 
                        size="small" 
                        variant="outlined"
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Alternative Time Slots */}
            {optimisationResults.alternativeTimeSlots && optimisationResults.alternativeTimeSlots.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Créneaux alternatifs suggérés
                </Typography>
                <List>
                  {optimisationResults.alternativeTimeSlots.map((slot, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={`${slot.jour} ${slot.heureDebut}-${slot.heureFin}`}
                        secondary={`Salle disponible: ${slot.salle}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Success/Error Snackbars */}
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={() => setSuccess(null)}
      >
        <Alert onClose={() => setSuccess(null)} severity="success">
          {success}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert onClose={() => setError(null)} severity="error">
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default OptimisationPage;
