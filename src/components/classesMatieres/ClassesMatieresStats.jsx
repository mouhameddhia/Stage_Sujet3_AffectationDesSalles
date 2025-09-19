import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress
} from '@mui/material';
import {
  School as SchoolIcon,
  Book as BookIcon,
  Group as GroupIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';

const ClassesMatieresStats = ({ classes, matieres }) => {
  // Calculate statistics
  const totalClasses = classes.length;
  const totalMatieres = matieres.length;
  const totalEtudiants = classes.reduce((sum, classe) => sum + (classe.nombreEtudiants || 0), 0);
  
  // Group by niveau
  const classesByNiveau = classes.reduce((acc, classe) => {
    acc[classe.niveau] = (acc[classe.niveau] || 0) + 1;
    return acc;
  }, {});
  
  // Group matieres by type
  const matieresByType = matieres.reduce((acc, matiere) => {
    acc[matiere.type] = (acc[matiere.type] || 0) + 1;
    return acc;
  }, {});
  
  // Calculate average duration
  const avgDuration = matieres.length > 0 
    ? matieres.reduce((sum, m) => sum + (m.dureeMinutes || 0), 0) / matieres.length 
    : 0;
  
  // Calculate coverage (classes with matieres)
  const classesWithMatieres = classes.filter(classe => {
    const classMatieres = matieres.filter(m => 
      m.classeId === classe.id || m.niveau === classe.niveau
    );
    return classMatieres.length > 0;
  }).length;
  
  const coveragePercentage = totalClasses > 0 ? (classesWithMatieres / totalClasses) * 100 : 0;

  const statCards = [
    {
      title: 'Total Classes',
      value: totalClasses,
      icon: <SchoolIcon />,
      color: 'primary.main',
      subtitle: 'Classes créées'
    },
    {
      title: 'Total Matières',
      value: totalMatieres,
      icon: <BookIcon />,
      color: 'secondary.main',
      subtitle: 'Matières disponibles'
    },
    {
      title: 'Total Étudiants',
      value: totalEtudiants,
      icon: <GroupIcon />,
      color: 'success.main',
      subtitle: 'Étudiants inscrits'
    },
    {
      title: 'Durée Moyenne',
      value: `${Math.round(avgDuration)} min`,
      icon: <ScheduleIcon />,
      color: 'info.main',
      subtitle: 'Par matière'
    }
  ];

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
        📊 Statistiques Générales
      </Typography>
      
      {/* Main Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ 
              borderRadius: 3, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              border: `2px solid ${stat.color}20`
            }}>
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  mb: 2,
                  color: stat.color
                }}>
                  {React.cloneElement(stat.icon, { sx: { fontSize: 40 } })}
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  {stat.value}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {stat.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.subtitle}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Detailed Stats */}
      <Grid container spacing={3}>
        {/* Classes by Niveau */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                📚 Répartition par Niveau
              </Typography>
              {Object.entries(classesByNiveau).map(([niveau, count]) => (
                <Box key={niveau} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {niveau}
                    </Typography>
                    <Chip 
                      label={count} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={(count / totalClasses) * 100} 
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Matieres by Type */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                🎯 Répartition par Type
              </Typography>
              {Object.entries(matieresByType).map(([type, count]) => (
                <Box key={type} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {type}
                    </Typography>
                    <Chip 
                      label={count} 
                      size="small" 
                      color="secondary" 
                      variant="outlined"
                    />
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={(count / totalMatieres) * 100} 
                    sx={{ height: 8, borderRadius: 4 }}
                    color="secondary"
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Coverage Progress */}
      <Card sx={{ mt: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <TrendingUpIcon color="success" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Couverture des Classes
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Classes avec matières assignées
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {classesWithMatieres} / {totalClasses} ({Math.round(coveragePercentage)}%)
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={coveragePercentage} 
            sx={{ height: 12, borderRadius: 6 }}
            color="success"
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {coveragePercentage < 50 ? '⚠️ Beaucoup de classes n\'ont pas encore de matières assignées' :
             coveragePercentage < 80 ? '📈 Bonne progression, continuez à assigner des matières' :
             '🎉 Excellent ! Presque toutes les classes ont des matières assignées'}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ClassesMatieresStats;
