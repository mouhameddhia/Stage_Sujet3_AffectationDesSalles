import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import {
  Analytics as AnalyticsIcon,
  Group as GroupIcon,
  Book as BookIcon,
  Schedule as ScheduleIcon,
  Assignment as AssignmentIcon,
  TrendingUp as TrendingUpIcon,
  Room as RoomIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { optimisationService } from '../services/sallesAffectationService';

const StatistiquesPage = () => {
  const [statistiques, setStatistiques] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load statistics
  const loadStatistiques = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await optimisationService.getStatistiques();
      setStatistiques(data);
    } catch (err) {
      setError('Erreur lors du chargement des statistiques: ' + err.message);
      // Mock data for development
      setStatistiques({
        totalClasses: 15,
        totalMatieres: 45,
        totalAffectations: 120,
        totalHoraires: 30,
        repartitionParNiveau: {
          'L1': 5,
          'L2': 4,
          'L3': 3,
          'M1': 2,
          'M2': 1
        },
        repartitionParProfesseur: {
          'Dr. Martin': 12,
          'Prof. Dupont': 8,
          'Dr. Bernard': 15,
          'Prof. Moreau': 10
        },
        repartitionParStatut: {
          'APPROVED': 85,
          'PENDING': 25,
          'REJECTED': 10
        },
        tauxUtilisationSalles: 78,
        moyenneAffectationsParClasse: 8,
        topSallesUtilisees: [
          { salle: 'Salle 101', utilisations: 25 },
          { salle: 'Salle 102', utilisations: 20 },
          { salle: 'Amphi A', utilisations: 18 },
          { salle: 'Labo Info', utilisations: 15 }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadStatistiques();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!statistiques) {
    return (
      <Box>
        <Typography variant="h6" color="error">
          Impossible de charger les statistiques
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <AnalyticsIcon color="primary" sx={{ fontSize: 40 }} />
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Tableau de Bord
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Statistiques et métriques de l'utilisation des salles
          </Typography>
        </Box>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <GroupIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {statistiques.totalClasses || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Classes
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <BookIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {statistiques.totalMatieres || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Matières
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <AssignmentIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {statistiques.totalAffectations || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Affectations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <ScheduleIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {statistiques.totalHoraires || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Créneaux horaires
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detailed Statistics */}
      <Grid container spacing={3}>
        {/* Répartition par niveau */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Répartition par niveau
              </Typography>
              <List>
                {statistiques.repartitionParNiveau && Object.entries(statistiques.repartitionParNiveau).map(([niveau, count]) => (
                  <ListItem key={niveau}>
                    <ListItemIcon>
                      <GroupIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={niveau}
                      secondary={`${count} classes`}
                    />
                    <Chip 
                      label={count} 
                      color="primary" 
                      size="small"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Répartition par professeur */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Répartition par professeur
              </Typography>
              <List>
                {statistiques.repartitionParProfesseur && Object.entries(statistiques.repartitionParProfesseur).map(([professeur, count]) => (
                  <ListItem key={professeur}>
                    <ListItemIcon>
                      <BookIcon color="success" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={professeur}
                      secondary={`${count} matières`}
                    />
                    <Chip 
                      label={count} 
                      color="success" 
                      size="small"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Statuts des affectations */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Statuts des affectations
              </Typography>
              <List>
                {statistiques.repartitionParStatut && Object.entries(statistiques.repartitionParStatut).map(([statut, count]) => {
                  const getStatusIcon = (status) => {
                    switch (status) {
                      case 'APPROVED': return <CheckCircleIcon color="success" />;
                      case 'PENDING': return <PendingIcon color="warning" />;
                      case 'REJECTED': return <CancelIcon color="error" />;
                      default: return <AssignmentIcon />;
                    }
                  };
                  
                  const getStatusColor = (status) => {
                    switch (status) {
                      case 'APPROVED': return 'success';
                      case 'PENDING': return 'warning';
                      case 'REJECTED': return 'error';
                      default: return 'default';
                    }
                  };
                  
                  const getStatusLabel = (status) => {
                    switch (status) {
                      case 'APPROVED': return 'Approuvées';
                      case 'PENDING': return 'En attente';
                      case 'REJECTED': return 'Rejetées';
                      default: return status;
                    }
                  };
                  
                  return (
                    <ListItem key={statut}>
                      <ListItemIcon>
                        {getStatusIcon(statut)}
                      </ListItemIcon>
                      <ListItemText 
                        primary={getStatusLabel(statut)}
                        secondary={`${count} affectations`}
                      />
                      <Chip 
                        label={count} 
                        color={getStatusColor(statut)} 
                        size="small"
                      />
                    </ListItem>
                  );
                })}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Top salles utilisées */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top salles utilisées
              </Typography>
              <List>
                {statistiques.topSallesUtilisees && statistiques.topSallesUtilisees.map((salle, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <RoomIcon color="info" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={salle.salle}
                      secondary={`${salle.utilisations} utilisations`}
                    />
                    <Chip 
                      label={`#${index + 1}`} 
                      color="info" 
                      size="small"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Métriques d'utilisation */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Métriques d'utilisation
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <TrendingUpIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" color="primary">
                      {statistiques.tauxUtilisationSalles || 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Taux d'utilisation des salles
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <AssignmentIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" color="success.main">
                      {statistiques.moyenneAffectationsParClasse || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Moyenne d'affectations par classe
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <ScheduleIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" color="info.main">
                      {Math.round((statistiques.totalAffectations || 0) / (statistiques.totalClasses || 1))}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Affectations par classe
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Error Snackbar */}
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

export default StatistiquesPage;
