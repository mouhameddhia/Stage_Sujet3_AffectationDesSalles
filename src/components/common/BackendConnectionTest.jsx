import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Chip,
  Grid,
  Divider
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Wifi as WifiIcon,
  WifiOff as WifiOffIcon
} from '@mui/icons-material';
import { classesService, matieresService } from '../../services/sallesAffectationService';

const BackendConnectionTest = () => {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [lastTest, setLastTest] = useState(null);

  const endpoints = [
    { name: 'Classes', service: classesService.getAll, endpoint: '/api/classes' },
    { name: 'Matières', service: matieresService.getAll, endpoint: '/api/matieres' },
    { name: 'Classes par niveau (L1)', service: () => classesService.getByNiveau('L1'), endpoint: '/api/classes/niveau/L1' },
    { name: 'Matières par niveau (L1)', service: () => matieresService.getByNiveau('L1'), endpoint: '/api/matieres/niveau/L1' }
  ];

  const testEndpoint = async (endpoint) => {
    try {
      console.log(`🧪 Test de l'endpoint: ${endpoint.endpoint}`);
      const startTime = Date.now();
      const result = await endpoint.service();
      const endTime = Date.now();
      
      return {
        success: true,
        data: result,
        responseTime: endTime - startTime,
        timestamp: new Date().toLocaleTimeString()
      };
    } catch (error) {
      console.error(`❌ Erreur pour ${endpoint.name}:`, error);
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toLocaleTimeString()
      };
    }
  };

  const runAllTests = async () => {
    setLoading(true);
    setTestResults({});
    
    console.log('🚀 Démarrage des tests de connexion...');
    console.log('📍 Backend URL: http://localhost:8084');
    
    const results = {};
    
    for (const endpoint of endpoints) {
      results[endpoint.name] = await testEndpoint(endpoint);
    }
    
    setTestResults(results);
    setLastTest(new Date().toLocaleString());
    setLoading(false);
    
    console.log('✅ Tests terminés:', results);
  };

  useEffect(() => {
    runAllTests();
  }, []);

  const getOverallStatus = () => {
    const results = Object.values(testResults);
    if (results.length === 0) return 'unknown';
    if (results.every(r => r.success)) return 'success';
    if (results.every(r => !r.success)) return 'error';
    return 'partial';
  };

  const overallStatus = getOverallStatus();

  return (
    <Card sx={{ mb: 3, borderRadius: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            🔧 Test de Connexion Backend
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {overallStatus === 'success' && (
              <Chip 
                icon={<CheckCircleIcon />} 
                label="Connecté" 
                color="success" 
                variant="outlined"
              />
            )}
            {overallStatus === 'error' && (
              <Chip 
                icon={<ErrorIcon />} 
                label="Déconnecté" 
                color="error" 
                variant="outlined"
              />
            )}
            {overallStatus === 'partial' && (
              <Chip 
                icon={<WifiIcon />} 
                label="Partiel" 
                color="warning" 
                variant="outlined"
              />
            )}
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={runAllTests}
              disabled={loading}
            >
              {loading ? 'Test...' : 'Tester'}
            </Button>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          URL du backend: <strong>http://localhost:8084</strong>
          {lastTest && ` • Dernier test: ${lastTest}`}
        </Typography>

        {overallStatus === 'error' && (
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Problème de connexion détecté :</strong><br />
              • Vérifiez que votre serveur Spring Boot est démarré sur le port 8084<br />
              • Vérifiez que CORS est configuré correctement<br />
              • Vérifiez les logs du serveur pour d'éventuelles erreurs
            </Typography>
          </Alert>
        )}

        <Grid container spacing={2}>
          {endpoints.map((endpoint) => {
            const result = testResults[endpoint.name];
            
            return (
              <Grid item xs={12} sm={6} key={endpoint.name}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {endpoint.name}
                    </Typography>
                    {result && (
                      result.success ? (
                        <CheckCircleIcon color="success" fontSize="small" />
                      ) : (
                        <ErrorIcon color="error" fontSize="small" />
                      )
                    )}
                  </Box>
                  
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    {endpoint.endpoint}
                  </Typography>
                  
                  {result && (
                    <Box>
                      {result.success ? (
                        <Box>
                          <Chip 
                            label={`${result.responseTime}ms`} 
                            size="small" 
                            color="success" 
                            variant="outlined"
                            sx={{ mr: 1 }}
                          />
                          <Chip 
                            label={`${Array.isArray(result.data) ? result.data.length : 'OK'}`} 
                            size="small" 
                            color="primary" 
                            variant="outlined"
                          />
                        </Box>
                      ) : (
                        <Typography variant="caption" color="error">
                          {result.error}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        {result.timestamp}
                      </Typography>
                    </Box>
                  )}
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default BackendConnectionTest;
