import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Book as BookIcon,
  School as SchoolIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';

const GestionEntitesPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [matieres, setMatieres] = useState([]);
  const [classes, setClasses] = useState([]);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // Form states for Matiere
  const [matiereForm, setMatiereForm] = useState({
    nom: '',
    code: '',
    dureeMinutes: 120,
    type: 'CM',
    capacite: 30,
    professeur: '',
    typeSalleRequise: 'Amphi',
    capaciteMinimale: 30,
    priorite: 3
  });

  // Form states for Classe
  const [classeForm, setClasseForm] = useState({
    nom: '',
    niveau: 'L1',
    nombreEtudiants: 30,
    blocPrefere: 'Bloc A',
    accessibiliteRequise: false
  });

  // Dialog states
  const [matiereDialogOpen, setMatiereDialogOpen] = useState(false);
  const [classeDialogOpen, setClasseDialogOpen] = useState(false);
  const [editingMatiere, setEditingMatiere] = useState(null);
  const [editingClasse, setEditingClasse] = useState(null);

  // Initialize with some sample data
  useEffect(() => {
    setMatieres([
      {
        id: 1,
        nom: 'Algorithmes et Programmation',
        code: 'INF101',
        dureeMinutes: 90,
        type: 'CM',
        capacite: 45,
        professeur: 'Dr. Martin',
        typeSalleRequise: 'Amphi',
        capaciteMinimale: 50,
        priorite: 5
      },
      {
        id: 2,
        nom: 'Mathématiques pour l\'Informatique',
        code: 'MATH101',
        dureeMinutes: 120,
        type: 'CM',
        capacite: 40,
        professeur: 'Dr. Dupont',
        typeSalleRequise: 'Amphi',
        capaciteMinimale: 45,
        priorite: 4
      }
    ]);

    setClasses([
      {
        id: 1,
        nom: 'L1 Informatique',
        niveau: 'L1',
        nombreEtudiants: 45,
        blocPrefere: 'Bloc A',
        accessibiliteRequise: false
      },
      {
        id: 2,
        nom: 'L1 Mathématiques',
        niveau: 'L1',
        nombreEtudiants: 40,
        blocPrefere: 'Bloc B',
        accessibiliteRequise: false
      }
    ]);
  }, []);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Matiere form handlers
  const handleMatiereFormChange = (field, value) => {
    setMatiereForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const openMatiereDialog = (matiere = null) => {
    if (matiere) {
      setEditingMatiere(matiere);
      setMatiereForm(matiere);
    } else {
      setEditingMatiere(null);
      setMatiereForm({
        nom: '',
        code: '',
        dureeMinutes: 120,
        type: 'CM',
        capacite: 30,
        professeur: '',
        typeSalleRequise: 'Amphi',
        capaciteMinimale: 30,
        priorite: 3
      });
    }
    setMatiereDialogOpen(true);
  };

  const saveMatiere = () => {
    if (!matiereForm.nom || !matiereForm.code || !matiereForm.professeur) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (editingMatiere) {
      // Update existing matiere
      setMatieres(prev => prev.map(m => 
        m.id === editingMatiere.id ? { ...matiereForm, id: editingMatiere.id } : m
      ));
      setSuccess('Matière mise à jour avec succès !');
    } else {
      // Create new matiere
      const newMatiere = {
        ...matiereForm,
        id: Date.now()
      };
      setMatieres(prev => [...prev, newMatiere]);
      setSuccess('Matière créée avec succès !');
    }

    setMatiereDialogOpen(false);
    setEditingMatiere(null);
  };

  const deleteMatiere = (id) => {
    setMatieres(prev => prev.filter(m => m.id !== id));
    setSuccess('Matière supprimée avec succès !');
  };

  // Classe form handlers
  const handleClasseFormChange = (field, value) => {
    setClasseForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const openClasseDialog = (classe = null) => {
    if (classe) {
      setEditingClasse(classe);
      setClasseForm(classe);
    } else {
      setEditingClasse(null);
      setClasseForm({
        nom: '',
        niveau: 'L1',
        nombreEtudiants: 30,
        blocPrefere: 'Bloc A',
        accessibiliteRequise: false
      });
    }
    setClasseDialogOpen(true);
  };

  const saveClasse = () => {
    if (!classeForm.nom || !classeForm.niveau) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (editingClasse) {
      // Update existing classe
      setClasses(prev => prev.map(c => 
        c.id === editingClasse.id ? { ...classeForm, id: editingClasse.id } : c
      ));
      setSuccess('Classe mise à jour avec succès !');
    } else {
      // Create new classe
      const newClasse = {
        ...classeForm,
        id: Date.now()
      };
      setClasses(prev => [...prev, newClasse]);
      setSuccess('Classe créée avec succès !');
    }

    setClasseDialogOpen(false);
    setEditingClasse(null);
  };

  const deleteClasse = (id) => {
    setClasses(prev => prev.filter(c => c.id !== id));
    setSuccess('Classe supprimée avec succès !');
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{ 
          fontWeight: 700, 
          mb: 2,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          🏗️ Gestion des Entités
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
          Créez et gérez vos matières et classes
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BookIcon />
                Matières ({matieres.length})
              </Box>
            } 
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SchoolIcon />
                Classes ({classes.length})
              </Box>
            } 
          />
        </Tabs>
      </Paper>

      {/* Matières Tab */}
      {activeTab === 0 && (
        <Box>
          {/* Header with Create Button */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              📚 Gestion des Matières
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openMatiereDialog()}
              sx={{ borderRadius: 2 }}
            >
              Créer une Matière
            </Button>
          </Box>

          {/* Matières Table */}
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Code</strong></TableCell>
                  <TableCell><strong>Nom</strong></TableCell>
                  <TableCell><strong>Professeur</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Durée</strong></TableCell>
                  <TableCell><strong>Capacité</strong></TableCell>
                  <TableCell><strong>Priorité</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {matieres.map((matiere) => (
                  <TableRow key={matiere.id} hover>
                    <TableCell>
                      <Chip label={matiere.code} color="primary" size="small" />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {matiere.nom}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {matiere.professeur}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={matiere.type} 
                        color={matiere.type === 'CM' ? 'primary' : 'secondary'} 
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {matiere.dureeMinutes} min
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {matiere.capacite} étudiants
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={`P${matiere.priorite}`} 
                        color={matiere.priorite >= 4 ? 'error' : 'default'} 
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openMatiereDialog(matiere)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => deleteMatiere(matiere.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Classes Tab */}
      {activeTab === 1 && (
        <Box>
          {/* Header with Create Button */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              🎓 Gestion des Classes
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openClasseDialog()}
              sx={{ borderRadius: 2 }}
            >
              Créer une Classe
            </Button>
          </Box>

          {/* Classes Table */}
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nom</strong></TableCell>
                  <TableCell><strong>Niveau</strong></TableCell>
                  <TableCell><strong>Étudiants</strong></TableCell>
                  <TableCell><strong>Bloc Préféré</strong></TableCell>
                  <TableCell><strong>Accessibilité</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {classes.map((classe) => (
                  <TableRow key={classe.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {classe.nom}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={classe.niveau} color="primary" size="small" />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {classe.nombreEtudiants} étudiants
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={classe.blocPrefere} color="secondary" size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={classe.accessibiliteRequise ? 'Oui' : 'Non'} 
                        color={classe.accessibiliteRequise ? 'success' : 'default'} 
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openClasseDialog(classe)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => deleteClasse(classe.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Matiere Dialog */}
      <Dialog open={matiereDialogOpen} onClose={() => setMatiereDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BookIcon color="primary" />
            {editingMatiere ? 'Modifier la Matière' : 'Créer une Matière'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom de la matière *"
                value={matiereForm.nom}
                onChange={(e) => handleMatiereFormChange('nom', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Code *"
                value={matiereForm.code}
                onChange={(e) => handleMatiereFormChange('code', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Professeur *"
                value={matiereForm.professeur}
                onChange={(e) => handleMatiereFormChange('professeur', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={matiereForm.type}
                  label="Type"
                  onChange={(e) => handleMatiereFormChange('type', e.target.value)}
                >
                  <MenuItem value="CM">CM - Cours Magistral</MenuItem>
                  <MenuItem value="TD">TD - Travaux Dirigés</MenuItem>
                  <MenuItem value="TP">TP - Travaux Pratiques</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Durée (minutes)"
                value={matiereForm.dureeMinutes}
                onChange={(e) => handleMatiereFormChange('dureeMinutes', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Capacité"
                value={matiereForm.capacite}
                onChange={(e) => handleMatiereFormChange('capacite', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Priorité (1-5)"
                value={matiereForm.priorite}
                onChange={(e) => handleMatiereFormChange('priorite', parseInt(e.target.value))}
                inputProps={{ min: 1, max: 5 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Type de salle requise</InputLabel>
                <Select
                  value={matiereForm.typeSalleRequise}
                  label="Type de salle requise"
                  onChange={(e) => handleMatiereFormChange('typeSalleRequise', e.target.value)}
                >
                  <MenuItem value="Amphi">Amphithéâtre</MenuItem>
                  <MenuItem value="Salle TD">Salle de TD</MenuItem>
                  <MenuItem value="Salle TP">Salle de TP</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Capacité minimale de salle"
                value={matiereForm.capaciteMinimale}
                onChange={(e) => handleMatiereFormChange('capaciteMinimale', parseInt(e.target.value))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMatiereDialogOpen(false)} startIcon={<CancelIcon />}>
            Annuler
          </Button>
          <Button onClick={saveMatiere} variant="contained" startIcon={<SaveIcon />}>
            {editingMatiere ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Classe Dialog */}
      <Dialog open={classeDialogOpen} onClose={() => setClasseDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SchoolIcon color="primary" />
            {editingClasse ? 'Modifier la Classe' : 'Créer une Classe'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom de la classe *"
                value={classeForm.nom}
                onChange={(e) => handleClasseFormChange('nom', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Niveau *</InputLabel>
                <Select
                  value={classeForm.niveau}
                  label="Niveau *"
                  onChange={(e) => handleClasseFormChange('niveau', e.target.value)}
                >
                  <MenuItem value="L1">L1 - Licence 1ère année</MenuItem>
                  <MenuItem value="L2">L2 - Licence 2ème année</MenuItem>
                  <MenuItem value="L3">L3 - Licence 3ème année</MenuItem>
                  <MenuItem value="M1">M1 - Master 1ère année</MenuItem>
                  <MenuItem value="M2">M2 - Master 2ème année</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Nombre d'étudiants"
                value={classeForm.nombreEtudiants}
                onChange={(e) => handleClasseFormChange('nombreEtudiants', parseInt(e.target.value))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Bloc préféré</InputLabel>
                <Select
                  value={classeForm.blocPrefere}
                  label="Bloc préféré"
                  onChange={(e) => handleClasseFormChange('blocPrefere', e.target.value)}
                >
                  <MenuItem value="Bloc A">Bloc A</MenuItem>
                  <MenuItem value="Bloc B">Bloc B</MenuItem>
                  <MenuItem value="Bloc C">Bloc C</MenuItem>
                  <MenuItem value="Bloc D">Bloc D</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Accessibilité requise</InputLabel>
                <Select
                  value={classeForm.accessibiliteRequise}
                  label="Accessibilité requise"
                  onChange={(e) => handleClasseFormChange('accessibiliteRequise', e.target.value)}
                >
                  <MenuItem value={false}>Non</MenuItem>
                  <MenuItem value={true}>Oui</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClasseDialogOpen(false)} startIcon={<CancelIcon />}>
            Annuler
          </Button>
          <Button onClick={saveClasse} variant="contained" startIcon={<SaveIcon />}>
            {editingClasse ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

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

export default GestionEntitesPage;
