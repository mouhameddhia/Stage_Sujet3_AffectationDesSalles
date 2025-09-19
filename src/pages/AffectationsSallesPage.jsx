import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { affectationsService, classesService, matieresService, horairesService } from '../services/sallesAffectationService';
import { getAffectationDisplayName } from '../utils/affectationDisplayUtils';
import DataTable from '../components/salles/DataTable';
import FormModal from '../components/salles/FormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';

const AffectationsSallesPage = () => {
  const [affectations, setAffectations] = useState([]);
  const [filteredAffectations, setFilteredAffectations] = useState([]);
  const [classes, setClasses] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [horaires, setHoraires] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAffectation, setEditingAffectation] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  
  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [affectationToDelete, setAffectationToDelete] = useState(null);
  
  // Filters
  const [filters, setFilters] = useState({
    status: '',
    classe: '',
    matiere: '',
    search: ''
  });

  // Form fields configuration
  const formFields = [
    {
      name: 'classeId',
      label: 'Classe',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'matiereId',
      label: 'Matière',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'horaireId',
      label: 'Horaire',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'salle',
      label: 'Salle',
      type: 'text',
      required: true,
      placeholder: 'Ex: Salle 101'
    }
  ];

  // Table columns configuration
  const columns = [
    { field: 'id', header: 'ID', minWidth: 80 },
    { field: 'classe.nom', header: 'Classe', minWidth: 200 },
    { field: 'displayName', header: 'Activité/Matière', minWidth: 200 },
    { field: 'horaire.jourSemaine', header: 'Jour', minWidth: 120 },
    { field: 'horaire.heureDebut', header: 'Début', minWidth: 120, type: 'time' },
    { field: 'horaire.heureFin', header: 'Fin', minWidth: 120, type: 'time' },
    { field: 'salle', header: 'Salle', minWidth: 120 },
    { field: 'status', header: 'Statut', minWidth: 120 }
  ];

  // Load all data
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [affectationsData, classesData, matieresData, horairesData] = await Promise.all([
        affectationsService.getAll(),
        classesService.getAll(),
        matieresService.getAll(),
        horairesService.getAll()
      ]);
      
      // Ajouter le champ displayName à chaque affectation
      const affectationsWithDisplayName = affectationsData.map(affectation => ({
        ...affectation,
        displayName: getAffectationDisplayName(affectation)
      }));
      
      setAffectations(affectationsWithDisplayName);
      setFilteredAffectations(affectationsWithDisplayName);
      setClasses(classesData);
      setMatieres(matieresData);
      setHoraires(horairesData);
    } catch (err) {
      setError('Erreur lors du chargement des données: ' + err.message);
    } finally {
      setLoading(false);
    }
  };
  
  // Apply filters
  const applyFilters = () => {
    let filtered = [...affectations];
    
    if (filters.status) {
      filtered = filtered.filter(affectation => affectation.status === filters.status);
    }
    
    if (filters.classe) {
      filtered = filtered.filter(affectation => affectation.classe?.id === parseInt(filters.classe));
    }
    
    if (filters.matiere) {
      filtered = filtered.filter(affectation => affectation.matiere?.id === parseInt(filters.matiere));
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(affectation => 
        affectation.classe?.nom?.toLowerCase().includes(searchLower) ||
        getAffectationDisplayName(affectation).toLowerCase().includes(searchLower) ||
        affectation.salle?.toLowerCase().includes(searchLower)
      );
    }
    
    setFilteredAffectations(filtered);
  };

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({ status: '', classe: '', matiere: '', search: '' });
    setFilteredAffectations(affectations);
  };

  // Handle form submission
  const handleSubmit = async (formData) => {
    setModalLoading(true);
    setModalError(null);
    
    try {
      if (editingAffectation) {
        await affectationsService.update(editingAffectation.id, formData);
        setSuccess('Affectation modifiée avec succès');
      } else {
        await affectationsService.create(formData);
        setSuccess('Affectation créée avec succès');
      }
      
      setModalOpen(false);
      setEditingAffectation(null);
      loadData();
    } catch (err) {
      setModalError('Erreur: ' + err.message);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (affectation) => {
    setEditingAffectation(affectation);
    setModalOpen(true);
  };

  // Handle delete
  const handleDelete = (affectation) => {
    setAffectationToDelete(affectation);
    setDeleteDialogOpen(true);
  };

  // Handle approve
  const handleApprove = async (affectation) => {
    try {
      await affectationsService.approve(affectation.id);
      setSuccess('Affectation approuvée avec succès');
      loadData();
    } catch (err) {
      setError('Erreur lors de l\'approbation: ' + err.message);
    }
  };

  // Handle reject
  const handleReject = async (affectation) => {
    try {
      await affectationsService.reject(affectation.id);
      setSuccess('Affectation rejetée avec succès');
      loadData();
    } catch (err) {
      setError('Erreur lors du rejet: ' + err.message);
    }
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!affectationToDelete) return;
    
    try {
      await affectationsService.delete(affectationToDelete.id);
      setSuccess('Affectation supprimée avec succès');
      loadData();
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message);
    } finally {
      setDeleteDialogOpen(false);
      setAffectationToDelete(null);
    }
  };

  // Close modal
  const closeModal = () => {
    setModalOpen(false);
    setEditingAffectation(null);
    setModalError(null);
  };

  // Get status label
  const getStatusLabel = (status) => {
    const statusMap = {
      'PENDING': 'En attente',
      'APPROVED': 'Approuvé',
      'REJECTED': 'Rejeté'
    };
    return statusMap[status] || status;
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  // Apply filters when filters change
  useEffect(() => {
    applyFilters();
  }, [filters, affectations, applyFilters]);

  // Update form options when data changes
  useEffect(() => {
    formFields.forEach(field => {
      if (field.name === 'classeId') {
        field.options = classes.map(classe => ({
          value: classe.id,
          label: `${classe.nom} (${classe.niveau})`
        }));
      }
      if (field.name === 'matiereId') {
        field.options = matieres.map(matiere => ({
          value: matiere.id,
          label: `${matiere.nom} - ${matiere.professeur}`
        }));
      }
      if (field.name === 'horaireId') {
        field.options = horaires.map(horaire => ({
          value: horaire.id,
          label: `${horaire.jourSemaine} ${horaire.heureDebut}-${horaire.heureFin}`
        }));
      }
    });
  }, [classes, matieres, horaires, formFields]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Gestion des Affectations de Salles
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setModalOpen(true)}
          sx={{ borderRadius: 2 }}
        >
          Nouvelle Affectation
        </Button>
      </Box>

      {/* Filters */}
      <Box sx={{ 
        display: 'flex', 
        gap: 2, 
        mb: 3, 
        p: 2, 
        bgcolor: 'background.paper', 
        borderRadius: 2,
        boxShadow: 1,
        flexWrap: 'wrap'
      }}>
        <TextField
          label="Rechercher"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
          placeholder="Classe, matière ou salle..."
        />
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Statut</InputLabel>
          <Select
            value={filters.status}
            label="Statut"
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <MenuItem value="">Tous les statuts</MenuItem>
            <MenuItem value="PENDING">En attente</MenuItem>
            <MenuItem value="APPROVED">Approuvé</MenuItem>
            <MenuItem value="REJECTED">Rejeté</MenuItem>
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Classe</InputLabel>
          <Select
            value={filters.classe}
            label="Classe"
            onChange={(e) => handleFilterChange('classe', e.target.value)}
          >
            <MenuItem value="">Toutes les classes</MenuItem>
            {classes.map(classe => (
              <MenuItem key={classe.id} value={classe.id}>
                {classe.nom}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Matière</InputLabel>
          <Select
            value={filters.matiere}
            label="Matière"
            onChange={(e) => handleFilterChange('matiere', e.target.value)}
          >
            <MenuItem value="">Toutes les matières</MenuItem>
            {matieres.map(matiere => (
              <MenuItem key={matiere.id} value={matiere.id}>
                {matiere.nom}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <Tooltip title="Effacer les filtres">
          <IconButton onClick={clearFilters} color="primary">
            <ClearIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Data Table */}
      <DataTable
        data={filteredAffectations}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onApprove={handleApprove}
        onReject={handleReject}
        loading={loading}
        emptyMessage="Aucune affectation trouvée"
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editingAffectation ? 'Modifier l\'affectation' : 'Nouvelle affectation'}
        fields={formFields}
        initialData={editingAffectation || {}}
        onSubmit={handleSubmit}
        loading={modalLoading}
        error={modalError}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer cette affectation ?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setAffectationToDelete(null);
        }}
      />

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

export default AffectationsSallesPage;
