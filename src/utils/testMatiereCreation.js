// Test utilitaire pour diagnostiquer les problèmes de création de matières
// Ouvrez la console du navigateur et exécutez ces fonctions

// Test de base - création d'une matière avec tous les champs
export const testMatiereCreation = async () => {
  console.log('🧪 Test de création de matière...');
  
  const testMatiere = {
    nom: "Test Matière",
    code: "TEST001",
    dureeMinutes: 90,
    type: "COURS",
    capacite: 30,
    professeur: "Dr. Test",
    typeSalleRequise: "SALLE",
    capaciteMinimale: 30,
    heureDebutMin: "08:00",
    heureFinMax: "18:00",
    priorite: "MOYENNE",
    niveau: "L1"
  };
  
  console.log('📝 Données à envoyer:', testMatiere);
  
  try {
    const response = await fetch('http://localhost:8084/api/matieres', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testMatiere),
    });
    
    console.log('📡 Réponse du serveur:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Erreur détaillée:', errorData);
      
      // Analyse des erreurs courantes
      if (errorData.message) {
        console.log('🔍 Message d\'erreur:', errorData.message);
      }
      if (errorData.errors) {
        console.log('🔍 Erreurs de validation:', errorData.errors);
      }
      if (errorData.fieldErrors) {
        console.log('🔍 Erreurs par champ:', errorData.fieldErrors);
      }
    } else {
      const result = await response.json();
      console.log('✅ Succès! Matière créée:', result);
    }
  } catch (error) {
    console.error('💥 Erreur réseau:', error);
  }
};

// Test avec différents ensembles de champs
export const testMatiereMinimal = async () => {
  console.log('🧪 Test de création de matière minimale...');
  
  const testMatiere = {
    nom: "Test Minimal",
    code: "MIN001",
    niveau: "L1"
  };
  
  console.log('📝 Données minimales:', testMatiere);
  
  try {
    const response = await fetch('http://localhost:8084/api/matieres', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testMatiere),
    });
    
    console.log('📡 Réponse:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Erreur:', errorData);
    } else {
      const result = await response.json();
      console.log('✅ Succès minimal:', result);
    }
  } catch (error) {
    console.error('💥 Erreur:', error);
  }
};

// Test de validation des champs
export const testMatiereValidation = async () => {
  console.log('🧪 Test de validation des champs...');
  
  const testCases = [
    {
      name: "Sans nom",
      data: { code: "TEST", niveau: "L1", type: "COURS" }
    },
    {
      name: "Sans code",
      data: { nom: "Test", niveau: "L1", type: "COURS" }
    },
    {
      name: "Sans niveau",
      data: { nom: "Test", code: "TEST", type: "COURS" }
    },
    {
      name: "Sans type",
      data: { nom: "Test", code: "TEST", niveau: "L1" }
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n🔍 Test: ${testCase.name}`);
    console.log('📝 Données:', testCase.data);
    
    try {
      const response = await fetch('http://localhost:8084/api/matieres', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testCase.data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.log(`❌ ${testCase.name} - Erreur attendue:`, errorData.message || errorData.error);
      } else {
        console.log(`⚠️ ${testCase.name} - Création inattendue réussie`);
      }
    } catch (error) {
      console.error(`💥 ${testCase.name} - Erreur réseau:`, error);
    }
  }
};

// Test de la structure de l'API
export const testMatiereAPIStructure = async () => {
  console.log('🧪 Test de la structure de l\'API matières...');
  
  try {
    // Test GET pour voir la structure des matières existantes
    const response = await fetch('http://localhost:8084/api/matieres');
    
    if (response.ok) {
      const matieres = await response.json();
      if (matieres.length > 0) {
        console.log('📋 Structure d\'une matière existante:', matieres[0]);
        console.log('🔑 Champs disponibles:', Object.keys(matieres[0]));
      } else {
        console.log('📋 Aucune matière existante');
      }
    } else {
      console.log('❌ Impossible de récupérer les matières:', response.status);
    }
  } catch (error) {
    console.error('💥 Erreur lors du test de structure:', error);
  }
};

// Fonction principale de diagnostic
export const runMatiereDiagnostic = async () => {
  console.log('🚀 Démarrage du diagnostic des matières...');
  console.log('=====================================');
  
  await testMatiereAPIStructure();
  console.log('\n=====================================');
  
  await testMatiereValidation();
  console.log('\n=====================================');
  
  await testMatiereMinimal();
  console.log('\n=====================================');
  
  await testMatiereCreation();
  console.log('\n=====================================');
  
  console.log('🏁 Diagnostic terminé!');
  console.log('\n💡 Conseils:');
  console.log('- Vérifiez que le backend est démarré sur le port 8084');
  console.log('- Vérifiez les logs du backend pour plus de détails');
  console.log('- Vérifiez que l\'entité Matiere a les bonnes annotations JPA');
  console.log('- Vérifiez que la base de données est accessible');
};

// Export pour utilisation dans la console
if (typeof window !== 'undefined') {
  window.testMatiereCreation = testMatiereCreation;
  window.testMatiereMinimal = testMatiereMinimal;
  window.testMatiereValidation = testMatiereValidation;
  window.testMatiereAPIStructure = testMatiereAPIStructure;
  window.runMatiereDiagnostic = runMatiereDiagnostic;
  
  console.log('🧪 Utilitaires de test des matières chargés!');
  console.log('Utilisez: runMatiereDiagnostic() pour un diagnostic complet');
}
