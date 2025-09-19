import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
  Box,
  Typography,
  Chip,
  Card,
  CardContent,
  Grid,
  Button
} from '@mui/material';
import {
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  School as SchoolIcon,
  Book as BookIcon,
  Group as GroupIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Code as CodeIcon
} from '@mui/icons-material';

const ClassesMatieresTable = ({ 
  classes, 
  matieres, 
  onEditClass, 
  onDeleteClass, 
  onEditMatiere, 
  onDeleteMatiere, 
  onAddMatiere 
}) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRow = (classeId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(classeId)) {
      newExpanded.delete(classeId);
    } else {
      newExpanded.add(classeId);
    }
    setExpandedRows(newExpanded);
  };

  const getMatieresForClass = (classeId) => {
    return matieres.filter(m => 
      m.classeId === classeId || 
      m.niveau === classes.find(c => c.id === classeId)?.niveau
    );
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h${mins > 0 ? mins : ''}`;
    }
    return `${mins}min`;
  };

  return (
    <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: 'primary.main' }}>
            <TableCell sx={{ color: 'white', fontWeight: 600 }}>Classe</TableCell>
            <TableCell sx={{ color: 'white', fontWeight: 600 }}>Niveau</TableCell>
            <TableCell sx={{ color: 'white', fontWeight: 600 }}>Étudiants</TableCell>
            <TableCell sx={{ color: 'white', fontWeight: 600 }}>Matières</TableCell>
            <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {classes.map((classe) => {
            const classMatieres = getMatieresForClass(classe.id);
            const isExpanded = expandedRows.has(classe.id);
            
            return (
              <React.Fragment key={classe.id}>
                {/* Main Class Row */}
                <TableRow 
                  hover 
                  sx={{ 
                    '& > *': { borderBottom: 'unset' },
                    backgroundColor: isExpanded ? 'action.hover' : 'inherit'
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SchoolIcon color="primary" />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {classe.nom}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={classe.niveau} 
                      color="primary" 
                      variant="outlined"
                      icon={<GroupIcon />}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {classe.nombreEtudiants} étudiants
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip 
                        label={`${classMatieres.length} matières`} 
                        color="secondary" 
                        variant="outlined"
                        icon={<BookIcon />}
                      />
                      <IconButton
                        size="small"
                        onClick={() => toggleRow(classe.id)}
                        sx={{ ml: 1 }}
                      >
                        {isExpanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => onAddMatiere(classe)}
                        sx={{ borderRadius: 2 }}
                      >
                        Matière
                      </Button>
                      <IconButton
                        size="small"
                        onClick={() => onEditClass(classe)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => onDeleteClass(classe)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
                
                {/* Expanded Matieres Row */}
                <TableRow>
                  <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={5}>
                    <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                      <Box sx={{ margin: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                          📚 Matières de {classe.nom}
                        </Typography>
                        
                        {classMatieres.length === 0 ? (
                          <Box sx={{ textAlign: 'center', py: 3 }}>
                            <Typography color="text.secondary" sx={{ mb: 2 }}>
                              Aucune matière assignée à cette classe
                            </Typography>
                            <Button
                              variant="contained"
                              startIcon={<AddIcon />}
                              onClick={() => onAddMatiere(classe)}
                              sx={{ borderRadius: 2 }}
                            >
                              Ajouter la première matière
                            </Button>
                          </Box>
                        ) : (
                          <Grid container spacing={2}>
                            {classMatieres.map((matiere) => (
                              <Grid item xs={12} sm={6} md={4} key={matiere.id}>
                                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                                  <CardContent sx={{ p: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                                      {matiere.nom}
                                    </Typography>
                                    
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                                      <Chip 
                                        label={matiere.code} 
                                        size="small" 
                                        color="primary" 
                                        icon={<CodeIcon />}
                                      />
                                      <Chip 
                                        label={matiere.type} 
                                        size="small" 
                                        color="secondary"
                                      />
                                      <Chip 
                                        label={formatDuration(matiere.dureeMinutes)} 
                                        size="small" 
                                        color="info"
                                        icon={<ScheduleIcon />}
                                      />
                                    </Box>
                                    
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                      <PersonIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                                      {matiere.professeur}
                                    </Typography>
                                    
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                      Capacité: {matiere.capacite} étudiants
                                    </Typography>
                                    
                                    {matiere.typeSalleRequise && (
                                      <Typography variant="body2" color="text.secondary">
                                        Salle: {matiere.typeSalleRequise}
                                      </Typography>
                                    )}
                                  </CardContent>
                                  
                                  <Box sx={{ p: 1, pt: 0, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                    <IconButton
                                      size="small"
                                      onClick={() => onEditMatiere(matiere)}
                                      color="primary"
                                    >
                                      <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                      size="small"
                                      onClick={() => onDeleteMatiere(matiere)}
                                      color="error"
                                    >
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </Box>
                                </Card>
                              </Grid>
                            ))}
                          </Grid>
                        )}
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ClassesMatieresTable;
