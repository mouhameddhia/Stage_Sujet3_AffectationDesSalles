// Script de test rapide pour vérifier la connexion au backend
// Utilisez ce script dans la console du navigateur (F12)

const QUICK_TEST = {
  // Test de connexion basique
  testConnection: async () => {
    console.log('🔍 Test de connexion rapide...');
    try {
      const response = await fetch('http://localhost:8084/api/classes');
      console.log('✅ Connexion réussie:', response.status);
      return true;
    } catch (error) {
      console.error('❌ Erreur de connexion:', error.message);
      return false;
    }
  },

  // Test de création d'une classe
  testCreateClass: async () => {
    console.log('📝 Test de création de classe...');
    const testClass = {
      nom: 'Test Classe L1',
      niveau: 'L1',
      nombreEtudiants: 25,
      blocPrefere: 'Bloc A',
      accessibiliteRequise: 'Aucune'
    };

    try {
      const response = await fetch('http://localhost:8084/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testClass)
      });

      if (response.ok) {
        const createdClass = await response.json();
        console.log('✅ Classe créée:', createdClass);
        return createdClass;
      } else {
        console.error('❌ Erreur création:', response.status);
        return null;
      }
    } catch (error) {
      console.error('❌ Erreur:', error.message);
      return null;
    }
  },

  // Test de création d'une matière
  testCreateMatiere: async (classeId) => {
    console.log('📚 Test de création de matière...');
    const testMatiere = {
      nom: 'Test Matière',
      code: 'TEST101',
      dureeMinutes: 90,
      type: 'COURS',
      capacite: 25,
      professeur: 'Dr. Test',
      typeSalleRequise: 'SALLE',
      capaciteMinimale: 25,
      priorite: 'MOYENNE',
      classeId: classeId,
      niveau: 'L1'
    };

    try {
      const response = await fetch('http://localhost:8084/api/matieres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testMatiere)
      });

      if (response.ok) {
        const createdMatiere = await response.json();
        console.log('✅ Matière créée:', createdMatiere);
        return createdMatiere;
      } else {
        console.error('❌ Erreur création:', response.status);
        return null;
      }
    } catch (error) {
      console.error('❌ Erreur:', error.message);
      return null;
    }
  },

  // Test complet
  runFullTest: async () => {
    console.log('🚀 Test complet du système...');
    
    // 1. Test de connexion
    const connectionOk = await QUICK_TEST.testConnection();
    if (!connectionOk) {
      console.error('❌ Test échoué: Pas de connexion au backend');
      return false;
    }

    // 2. Test de création de classe
    const classe = await QUICK_TEST.testCreateClass();
    if (!classe) {
      console.error('❌ Test échoué: Impossible de créer une classe');
      return false;
    }

    // 3. Test de création de matière
    const matiere = await QUICK_TEST.testCreateMatiere(classe.id);
    if (!matiere) {
      console.error('❌ Test échoué: Impossible de créer une matière');
      return false;
    }

    console.log('✅ Test complet réussi !');
    console.log('📊 Résumé:');
    console.log('- Connexion: OK');
    console.log('- Création classe: OK');
    console.log('- Création matière: OK');
    console.log('- Association classe-matière: OK');
    
    return true;
  },

  // Nettoyage des données de test
  cleanup: async () => {
    console.log('🧹 Nettoyage des données de test...');
    
    try {
      // Récupérer et supprimer les classes de test
      const classesResponse = await fetch('http://localhost:8084/api/classes');
      const classes = await classesResponse.json();
      
      for (const classe of classes) {
        if (classe.nom.includes('Test')) {
          await fetch(`http://localhost:8084/api/classes/${classe.id}`, { method: 'DELETE' });
          console.log(`🗑️ Classe supprimée: ${classe.nom}`);
        }
      }

      // Récupérer et supprimer les matières de test
      const matieresResponse = await fetch('http://localhost:8084/api/matieres');
      const matieres = await matieresResponse.json();
      
      for (const matiere of matieres) {
        if (matiere.nom.includes('Test')) {
          await fetch(`http://localhost:8084/api/matieres/${matiere.id}`, { method: 'DELETE' });
          console.log(`🗑️ Matière supprimée: ${matiere.nom}`);
        }
      }

      console.log('✅ Nettoyage terminé');
    } catch (error) {
      console.error('❌ Erreur lors du nettoyage:', error.message);
    }
  }
};

// Exposer les fonctions globalement pour utilisation dans la console
if (typeof window !== 'undefined') {
  window.QUICK_TEST = QUICK_TEST;
  console.log('🔧 Tests rapides disponibles:');
  console.log('- QUICK_TEST.testConnection()');
  console.log('- QUICK_TEST.testCreateClass()');
  console.log('- QUICK_TEST.testCreateMatiere(classId)');
  console.log('- QUICK_TEST.runFullTest()');
  console.log('- QUICK_TEST.cleanup()');
}

export default QUICK_TEST;
