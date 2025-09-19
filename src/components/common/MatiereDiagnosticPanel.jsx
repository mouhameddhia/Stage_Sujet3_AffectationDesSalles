import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  Grid
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  BugReport as BugReportIcon,
  PlayArrow as PlayArrowIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon
} from '@mui/icons-material';

const MatiereDiagnosticPanel = () => {
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testMatiere, setTestMatiere] = useState({
    nom: "Test Matière",
    code: "TEST001",
    dureeMinutes: 90,
    type: "CM",
    capacite: 30,
    professeur: "Dr. Test",
    typeSalleRequise: "SALLE",
    capaciteMinimale: 30,
    heureDebutMin: "08:00",
    heureFinMax: "18:00",
    priorite: 1,
    niveau: "L1",
    classeId: ''
  });

  const addResult = (test, status, message, details = null) => {
    setTestResults(prev => [...prev, {
      id: Date.now(),
      test,
      status,
      message,
      details,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const testMatiereCreation = async () => {
    setIsRunning(true);
    addResult("Création de matière", "running", "Test en cours...");
    
    try {
      const response = await fetch('http://localhost:8084/api/matieres', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...testMatiere,
          priorite: testMatiere.priorite || null,
          classeId: testMatiere.classeId ? Number(testMatiere.classeId) : null
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        addResult(
          "Création de matière", 
          "error", 
          `Erreur ${response.status}: ${response.statusText}`,
          errorData
        );
      } else {
        const result = await response.json();
        addResult(
          "Création de matière", 
          "success", 
          "Matière créée avec succès!",
          result
        );
      }
    } catch (error) {
      addResult(
        "Création de matière", 
        "error", 
        "Erreur réseau: " + error.message
      );
    } finally {
      setIsRunning(false);
    }
  };

  const testMatiereMinimal = async () => {
    setIsRunning(true);
    addResult("Test minimal", "running", "Test en cours...");
    
    const minimalData = {
      nom: "Test Minimal",
      code: "MIN001",
      dureeMinutes: 60,
      capacite: 25
    };
    
    try {
      const response = await fetch('http://localhost:8084/api/matieres', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(minimalData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        addResult(
          "Test minimal", 
          "error", 
          `Erreur ${response.status}: ${response.statusText}`,
          errorData
        );
      } else {
        const result = await response.json();
        addResult(
          "Test minimal", 
          "success", 
          "Test minimal réussi!",
          result
        );
      }
    } catch (error) {
      addResult(
        "Test minimal", 
        "error", 
        "Erreur réseau: " + error.message
      );
    } finally {
      setIsRunning(false);
    }
  };

  const testAPIStructure = async () => {
    setIsRunning(true);
    addResult("Structure API", "running", "Test en cours...");
    
    try {
      const response = await fetch('http://localhost:8084/api/matieres');
      
      if (response.ok) {
        const matieres = await response.json();
        if (matieres.length > 0) {
          addResult(
            "Structure API", 
            "success", 
            `${matieres.length} matière(s) trouvée(s)`,
            {
              structure: Object.keys(matieres[0]),
              exemple: matieres[0]
            }
          );
        } else {
          addResult(
            "Structure API", 
            "success", 
            "API accessible, aucune matière existante"
          );
        }
      } else {
        let details = null;
        try { details = await response.json(); } catch(_) {}
        addResult(
          "Structure API", 
          "error", 
          `Erreur ${response.status}: ${response.statusText}`,
          details
        );
      }
    } catch (error) {
      addResult(
        "Structure API", 
        "error", 
        "Erreur réseau: " + error.message
      );
    } finally {
      setIsRunning(false);
    }
  };

  const runFullDiagnostic = async () => {
    setTestResults([]);
    await testAPIStructure();
    await new Promise(resolve => setTimeout(resolve, 500));
    await testMatiereMinimal();
    await new Promise(resolve => setTimeout(resolve, 500));
    await testMatiereCreation();
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircleIcon color="success" />;
      case 'error': return <ErrorIcon color="error" />;
      case 'running': return <PlayArrowIcon color="primary" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'success.main';
      case 'error': return 'error.main';
      case 'running': return 'info.main';
      default: return 'text.secondary';
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <BugReportIcon sx={{ mr: 1, color: 'warning.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          🧪 Diagnostic des Matières
        </Typography>
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Utilisez ces outils pour diagnostiquer les problèmes de création de matières
      </Typography>

      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Configuration de test
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nom"
                value={testMatiere.nom}
                onChange={(e) => setTestMatiere({...testMatiere, nom: e.target.value})}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Code"
                value={testMatiere.code}
                onChange={(e) => setTestMatiere({...testMatiere, code: e.target.value})}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={testMatiere.type}
                  label="Type"
                  onChange={(e) => setTestMatiere({...testMatiere, type: e.target.value})}
                >
                  <MenuItem value="CM">CM</MenuItem>
                  <MenuItem value="TD">TD</MenuItem>
                  <MenuItem value="TP">TP</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Niveau</InputLabel>
                <Select
                  value={testMatiere.niveau}
                  label="Niveau"
                  onChange={(e) => setTestMatiere({...testMatiere, niveau: e.target.value})}
                >
                  <MenuItem value="L1">L1</MenuItem>
                  <MenuItem value="L2">L2</MenuItem>
                  <MenuItem value="L3">L3</MenuItem>
                  <MenuItem value="M1">M1</MenuItem>
                  <MenuItem value="M2">M2</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Durée (minutes)"
                type="number"
                value={testMatiere.dureeMinutes}
                onChange={(e) => setTestMatiere({...testMatiere, dureeMinutes: Number(e.target.value)})}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Capacité"
                type="number"
                value={testMatiere.capacite}
                onChange={(e) => setTestMatiere({...testMatiere, capacite: Number(e.target.value)})}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Classe ID (optionnel)"
                type="number"
                value={testMatiere.classeId}
                onChange={(e) => setTestMatiere({...testMatiere, classeId: e.target.value})}
                size="small"
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          onClick={runFullDiagnostic}
          disabled={isRunning}
          startIcon={<PlayArrowIcon />}
        >
          Diagnostic Complet
        </Button>
        <Button
          variant="outlined"
          onClick={testAPIStructure}
          disabled={isRunning}
        >
          Test Structure API
        </Button>
        <Button
          variant="outlined"
          onClick={testMatiereMinimal}
          disabled={isRunning}
        >
          Test Minimal
        </Button>
        <Button
          variant="outlined"
          onClick={testMatiereCreation}
          disabled={isRunning}
        >
          Test Création
        </Button>
        <Button
          variant="text"
          onClick={clearResults}
          color="secondary"
        >
          Effacer
        </Button>
      </Box>

      {testResults.length > 0 && (
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            Résultats des tests ({testResults.length})
          </Typography>
          
          {testResults.map((result) => (
            <Box key={result.id} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                {getStatusIcon(result.status)}
                <Typography 
                  variant="body2" 
                  sx={{ 
                    ml: 1, 
                    fontWeight: 600,
                    color: getStatusColor(result.status)
                  }}
                >
                  {result.test}
                </Typography>
                <Chip 
                  label={result.timestamp} 
                  size="small" 
                  variant="outlined" 
                  sx={{ ml: 'auto' }}
                />
              </Box>
              
              <Typography variant="body2" sx={{ mb: 1 }}>
                {result.message}
              </Typography>
              
              {result.details && (
                <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    Détails:
                  </Typography>
                  <pre style={{ 
                    fontSize: '12px', 
                    margin: '4px 0 0 0',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word'
                  }}>
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      )}

      {isRunning && (
        <Alert severity="info" sx={{ mt: 2 }}>
          Tests en cours... Veuillez patienter.
        </Alert>
      )}
    </Paper>
  );
};

export default MatiereDiagnosticPanel;
