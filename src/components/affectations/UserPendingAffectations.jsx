import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Alert,
  CircularProgress,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Badge
} from '@mui/material';
import {
  Schedule as PendingIcon,
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  Refresh as RefreshIcon,
  Room as RoomIcon,
  Event as EventIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { affectationsService } from '../../services/sallesAffectationService';
import './UserPendingAffectations.css';

const UserPendingAffectations = () => {
  const [myAffectations, setMyAffectations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'approved', 'rejected'

  // Load user's all affectations (pending, approved, rejected)
  const loadMyAffectations = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 UserPendingAffectations: Loading all user affectations...');
      
      // Get all affectations for the user (pending, approved, rejected)
      const data = await affectationsService.getMyAffectations();
      console.log('✅ UserPendingAffectations: Received data:', data);
      console.log('🔍 UserPendingAffectations: Data structure analysis:', {
        totalItems: data.length,
        firstItem: data[0] || null,
        allStatuses: data.map(a => a.status),
        allIds: data.map(a => a.id || a.idaffectation)
      });
      setMyAffectations(data);
      
      // Count by status
      const pendingCount = data.filter(a => (a.status || '').toLowerCase() === 'pending').length;
      const approvedCount = data.filter(a => (a.status || '').toLowerCase() === 'approved').length;
      const rejectedCount = data.filter(a => (a.status || '').toLowerCase() === 'rejected').length;
      
      setSuccess(`Chargé ${data.length} demandes (${pendingCount} en attente, ${approvedCount} acceptées, ${rejectedCount} rejetées)`);
    } catch (err) {
      console.error('❌ Error loading my affectations:', err);
      setError('Erreur lors du chargement de vos demandes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyAffectations();
    // Auto-refresh every 12 seconds so approvals/rejections appear without manual reload
    const id = setInterval(() => {
      loadMyAffectations();
    }, 12000);
    return () => clearInterval(id);
  }, []);

  // Get status color and icon
  const getStatusInfo = (status) => {
    const normalizedStatus = (status || '').toLowerCase();
    switch (normalizedStatus) {
      case 'pending':
        return {
          color: 'warning',
          icon: <PendingIcon />,
          label: 'En attente',
          description: 'En attente d\'approbation par un administrateur'
        };
      case 'approved':
        return {
          color: 'success',
          icon: <ApprovedIcon />,
          label: 'Approuvée',
          description: 'Votre demande a été approuvée'
        };
      case 'rejected':
        return {
          color: 'error',
          icon: <RejectedIcon />,
          label: 'Rejetée',
          description: 'Votre demande a été rejetée'
        };
      default:
        return {
          color: 'default',
          icon: <InfoIcon />,
          label: status || 'Inconnu',
          description: 'Statut non défini'
        };
    }
  };

  // Filter affectations by status
  const getFilteredAffectations = () => {
    const norm = (s) => (s || '').toString().trim().toLowerCase();
    return myAffectations.filter(affectation => {
      const status = norm(affectation.status);
      if (activeTab === 'pending') return status === 'pending';
      if (activeTab === 'approved') return status === 'approved';
      if (activeTab === 'rejected') return status === 'rejected';
      return true;
    });
  };

  // Get counts for each status
  const getStatusCounts = () => {
    const pendingCount = myAffectations.filter(a => (a.status || '').toLowerCase() === 'pending').length;
    const approvedCount = myAffectations.filter(a => (a.status || '').toLowerCase() === 'approved').length;
    const rejectedCount = myAffectations.filter(a => (a.status || '').toLowerCase() === 'rejected').length;
    
    return { pendingCount, approvedCount, rejectedCount };
  };

  // Format date and time
  const formatDateTime = (date, time) => {
    const dateObj = new Date(`${date}T${time}`);
    return dateObj.toLocaleString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format request time
  const formatRequestTime = (requestTime) => {
    if (!requestTime) return 'N/A';
    const dateObj = new Date(requestTime);
    return dateObj.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box className="user-pending-affectations">
      {/* Header */}
      <Card className="user-dashboard-header">
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                📋 Mes Demandes d'Affectation
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Suivez l'état de vos demandes d'activités personnalisées
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadMyAffectations}
              disabled={loading}
            >
              Actualiser
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Status Tabs */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Tabs 
            value={activeTab} 
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="fullWidth"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab 
              label={
                <Badge badgeContent={getStatusCounts().pendingCount} color="warning">
                  <Box display="flex" alignItems="center" gap={1}>
                    <PendingIcon />
                    En Attente
                  </Box>
                </Badge>
              } 
              value="pending"
            />
            <Tab 
              label={
                <Badge badgeContent={getStatusCounts().approvedCount} color="success">
                  <Box display="flex" alignItems="center" gap={1}>
                    <ApprovedIcon />
                    Acceptées
                  </Box>
                </Badge>
              } 
              value="approved"
            />
            <Tab 
              label={
                <Badge badgeContent={getStatusCounts().rejectedCount} color="error">
                  <Box display="flex" alignItems="center" gap={1}>
                    <RejectedIcon />
                    Rejetées
                  </Box>
                </Badge>
              } 
              value="rejected"
            />
          </Tabs>
        </CardContent>
      </Card>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Affectations Table */}
      <Paper className="user-affectations-table-container">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Salle</strong></TableCell>
                <TableCell><strong>Activité</strong></TableCell>
                <TableCell><strong>Date & Heure</strong></TableCell>
                <TableCell><strong>Demande</strong></TableCell>
                <TableCell><strong>Statut</strong></TableCell>
                <TableCell><strong>Détails</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {getFilteredAffectations().length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Box py={4}>
                      <Typography variant="h6" color="text.secondary">
                        📝 Aucune demande {activeTab === 'pending' ? 'en attente' : activeTab === 'approved' ? 'acceptée' : 'rejetée'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {activeTab === 'pending' ? 'Vous n\'avez pas de demande d\'activité en attente d\'approbation' : 
                         activeTab === 'approved' ? 'Vous n\'avez pas de demande acceptée' : 
                         'Vous n\'avez pas de demande rejetée'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                getFilteredAffectations().map((affectation) => {
                  const statusInfo = getStatusInfo(affectation.status);
                  return (
                    <TableRow key={affectation.id || affectation.idaffectation} className="affectation-row">
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <RoomIcon sx={{ mr: 1, color: 'secondary.main' }} />
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {affectation.salle?.nom || affectation.nomSalle || 'Salle non assignée'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Capacité: {affectation.salle?.capacite || affectation.capaciteSalle || 'N/A'}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={affectation.typeAffectation || affectation.typeactivite || 'Activité'}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <EventIcon sx={{ mr: 1, color: 'info.main' }} />
                          <Box>
                            <Typography variant="body2">
                              {affectation.horaire?.heureDebut ? 
                                formatDateTime(affectation.date, affectation.horaire.heureDebut) :
                                affectation.date || 'Date non définie'
                              }
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Fin: {affectation.horaire?.heureFin || affectation.heurefin || 'N/A'}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatRequestTime(affectation.createdAt || affectation.requestTime)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {statusInfo.icon}
                          <Chip
                            label={statusInfo.label}
                            color={statusInfo.color}
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        {(affectation.status || '').toLowerCase() === 'rejected' && affectation.rejectionReason && (
                          <Tooltip title={affectation.rejectionReason} arrow>
                            <IconButton size="small" color="error">
                              <InfoIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {(affectation.status || '').toLowerCase() === 'approved' && (
                          <Tooltip title="Demande approuvée" arrow>
                            <IconButton size="small" color="success">
                              <ApprovedIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {(affectation.status || '').toLowerCase() === 'pending' && (
                          <Tooltip title="En attente d'approbation" arrow>
                            <IconButton size="small" color="warning">
                              <PendingIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Status Legend */}
      <Card className="status-legend" sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📊 Légende des Statuts
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center">
                <Chip
                  icon={<PendingIcon />}
                  label="En attente"
                  color="warning"
                  size="small"
                  sx={{ mr: 2 }}
                />
                <Typography variant="body2">
                  Votre demande est en cours d'examen par un administrateur
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center">
                <Chip
                  icon={<ApprovedIcon />}
                  label="Approuvée"
                  color="success"
                  size="small"
                  sx={{ mr: 2 }}
                />
                <Typography variant="body2">
                  Votre demande a été approuvée et la salle vous est réservée
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center">
                <Chip
                  icon={<RejectedIcon />}
                  label="Rejetée"
                  color="error"
                  size="small"
                  sx={{ mr: 2 }}
                />
                <Typography variant="body2">
                  Votre demande a été rejetée (cliquez sur l'icône pour voir la raison)
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserPendingAffectations;
