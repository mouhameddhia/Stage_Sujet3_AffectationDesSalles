import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Alert,
  Snackbar,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { matieresService } from '../services/sallesAffectationService';
import DataTable from '../components/salles/DataTable';
import FormModal from '../components/salles/FormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';

const MatieresPage = () => {
  const [matieres, setMatieres] = useState([]);
  const [filteredMatieres, setFilteredMatieres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMatiere, setEditingMatiere] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  
  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [matiereToDelete, setMatiereToDelete] = useState(null);
  
  // Filters
  const [filters, setFilters] = useState({
    professeur: '',
    search: ''
  });

  // Form fields configuration
  const formFields = [
    {
      name: 'nom',
      label: 'Nom de la matière',
      type: 'text',
      required: true,
      placeholder: 'Ex: Algorithmes et structures de données'
    },
    {
      name: 'code',
      label: 'Code de la matière',
      type: 'text',
      required: true,
      placeholder: 'Ex: INF101'
    },
    {
      name: 'dureeMinutes',
      label: 'Durée (minutes)',
      type: 'number',
      required: true,
      inputProps: { min: 30, max: 480, step: 30 }
    },
    {
      name: 'professeur',
      label: 'Professeur',
      type: 'text',
      required: true,
      placeholder: 'Ex: Dr. Martin Dupont'
    }
  ];

  // Table columns configuration
  const columns = [
    { field: 'id', header: 'ID', minWidth: 80 },
    { field: 'nom', header: 'Nom', minWidth: 250 },
    { field: 'code', header: 'Code', minWidth: 120 },
    { field: 'dureeMinutes', header: 'Durée (min)', minWidth: 120, numeric: true },
    { field: 'professeur', header: 'Professeur', minWidth: 200 }
  ];

  // Load matieres
  const loadMatieres = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await matieresService.getAll();
      setMatieres(data);
      setFilteredMatieres(data);
    } catch (err) {
      setError('Erreur lors du chargement des matières: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...matieres];
    
    if (filters.professeur) {
      filtered = filtered.filter(matiere => 
        matiere.professeur.toLowerCase().includes(filters.professeur.toLowerCase())
      );
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(matiere => 
        matiere.nom.toLowerCase().includes(searchLower) ||
        matiere.code.toLowerCase().includes(searchLower) ||
        matiere.professeur.toLowerCase().includes(searchLower)
      );
    }
    
    setFilteredMatieres(filtered);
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
    setFilters({ professeur: '', search: '' });
    setFilteredMatieres(matieres);
  };

  // Handle form submission
  const handleSubmit = async (formData) => {
    setModalLoading(true);
    setModalError(null);
    
    try {
      if (editingMatiere) {
        await matieresService.update(editingMatiere.id, formData);
        setSuccess('Matière modifiée avec succès');
      } else {
        await matieresService.create(formData);
        setSuccess('Matière créée avec succès');
      }
      
      setModalOpen(false);
      setEditingMatiere(null);
      loadMatieres();
    } catch (err) {
      setModalError('Erreur: ' + err.message);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (matiere) => {
    setEditingMatiere(matiere);
    setModalOpen(true);
  };

  // Handle delete
  const handleDelete = (matiere) => {
    setMatiereToDelete(matiere);
    setDeleteDialogOpen(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!matiereToDelete) return;
    
    try {
      await matieresService.delete(matiereToDelete.id);
      setSuccess('Matière supprimée avec succès');
      loadMatieres();
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message);
    } finally {
      setDeleteDialogOpen(false);
      setMatiereToDelete(null);
    }
  };

  // Close modal
  const closeModal = () => {
    setModalOpen(false);
    setEditingMatiere(null);
    setModalError(null);
  };

  // Load data on component mount
  useEffect(() => {
    loadMatieres();
  }, []);

  // Apply filters when filters change
  useEffect(() => {
    applyFilters();
  }, [filters, matieres, applyFilters]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Gestion des Matières
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setModalOpen(true)}
          sx={{ borderRadius: 2 }}
        >
          Nouvelle Matière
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
        boxShadow: 1
      }}>
        <TextField
          label="Rechercher"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
          placeholder="Nom, code ou professeur..."
        />
        
        <TextField
          label="Professeur"
          value={filters.professeur}
          onChange={(e) => handleFilterChange('professeur', e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
          placeholder="Filtrer par professeur..."
        />
        
        <Tooltip title="Effacer les filtres">
          <IconButton onClick={clearFilters} color="primary">
            <ClearIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Data Table */}
      <DataTable
        data={filteredMatieres}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        emptyMessage="Aucune matière trouvée"
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editingMatiere ? 'Modifier la matière' : 'Nouvelle matière'}
        fields={formFields}
        initialData={editingMatiere || {}}
        onSubmit={handleSubmit}
        loading={modalLoading}
        error={modalError}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la matière "${matiereToDelete?.nom}" ?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setMatiereToDelete(null);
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

export default MatieresPage;
