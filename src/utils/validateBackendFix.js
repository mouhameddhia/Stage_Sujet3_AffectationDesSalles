// Script de validation des corrections backend
// Utilisez ce script dans la console du navigateur (F12) après avoir appliqué les corrections

const BACKEND_VALIDATION = {
  // Test de validation CORS
  testCORSFix: async () => {
    console.log('🌐 Test de validation CORS...');
    
    try {
      const response = await fetch('http://localhost:8084/api/classes', {
        method: 'OPTIONS',
        headers: {
          'Origin': 'http://localhost:3000',
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'Content-Type'
        }
      });

      const allowOrigin = response.headers.get('Access-Control-Allow-Origin');
      const allowMethods = response.headers.get('Access-Control-Allow-Methods');
      
      console.log('📊 CORS Headers:');
      console.log('- Access-Control-Allow-Origin:', allowOrigin);
      console.log('- Access-Control-Allow-Methods:', allowMethods);
      
      if (allowOrigin && allowOrigin.includes('localhost:3000')) {
        console.log('✅ CORS configuré correctement !');
        return true;
      } else {
        console.log('❌ CORS non configuré ou mal configuré');
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur test CORS:', error.message);
      return false;
    }
  },

  // Test de validation des tables
  testDatabaseTables: async () => {
    console.log('🗄️ Test de validation des tables...');
    
    const endpoints = [
      { name: 'Classes', url: '/classes' },
      { name: 'Matières', url: '/matieres' },
      { name: 'Salles', url: '/salles' },
      { name: 'Horaires', url: '/horaires' },
      { name: 'Affectations', url: '/affectations' }
    ];

    const results = {};

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`http://localhost:8084/api${endpoint.url}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ ${endpoint.name}: Table créée (${data.length} éléments)`);
          results[endpoint.name] = { success: true, count: data.length };
        } else {
          const errorText = await response.text();
          console.log(`❌ ${endpoint.name}: ${response.status} - ${errorText}`);
          results[endpoint.name] = { success: false, error: errorText };
        }
      } catch (error) {
        console.error(`❌ ${endpoint.name}: Erreur réseau - ${error.message}`);
        results[endpoint.name] = { success: false, error: error.message };
      }
    }

    return results;
  },

  // Test de création de données
  testDataCreation: async () => {
    console.log('📝 Test de création de données...');
    
    // Test création classe
    const testClass = {
      nom: 'Test Classe Validation',
      niveau: 'L1',
      nombreEtudiants: 25,
      blocPrefere: 'Bloc A',
      accessibiliteRequise: 'Aucune'
    };

    try {
      console.log('🔍 Test création classe...');
      const response = await fetch('http://localhost:8084/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(testClass)
      });

      if (response.ok) {
        const createdClass = await response.json();
        console.log('✅ Classe créée avec succès:', createdClass);
        
        // Test création matière
        const testMatiere = {
          nom: 'Test Matière Validation',
          code: 'VAL101',
          dureeMinutes: 90,
          type: 'COURS',
          capacite: 25,
          professeur: 'Dr. Validation',
          typeSalleRequise: 'SALLE',
          capaciteMinimale: 25,
          priorite: 'MOYENNE',
          niveau: 'L1'
        };

        console.log('🔍 Test création matière...');
        const matiereResponse = await fetch('http://localhost:8084/api/matieres', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(testMatiere)
        });

        if (matiereResponse.ok) {
          const createdMatiere = await matiereResponse.json();
          console.log('✅ Matière créée avec succès:', createdMatiere);
          return { success: true, class: createdClass, matiere: createdMatiere };
        } else {
          const errorText = await matiereResponse.text();
          console.log('❌ Erreur création matière:', errorText);
          return { success: false, step: 'create_matiere', error: errorText };
        }
      } else {
        const errorText = await response.text();
        console.log('❌ Erreur création classe:', errorText);
        return { success: false, step: 'create_class', error: errorText };
      }
    } catch (error) {
      console.error('❌ Erreur lors des tests de création:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Validation complète
  runCompleteValidation: async () => {
    console.log('🚀 Validation complète du backend...');
    console.log('📍 URL du backend: http://localhost:8084');
    
    const results = {
      timestamp: new Date().toISOString(),
      backendUrl: 'http://localhost:8084'
    };

    // 1. Test CORS
    console.log('\n=== 1. Test CORS ===');
    results.cors = await BACKEND_VALIDATION.testCORSFix();

    // 2. Test des tables
    console.log('\n=== 2. Test des tables ===');
    results.tables = await BACKEND_VALIDATION.testDatabaseTables();

    // 3. Test de création
    console.log('\n=== 3. Test de création ===');
    results.creation = await BACKEND_VALIDATION.testDataCreation();

    // Analyse des résultats
    console.log('\n=== 📊 Résultats de la validation ===');
    
    const tableResults = Object.values(results.tables || {});
    const successfulTables = tableResults.filter(r => r.success).length;
    const totalTables = tableResults.length;

    console.log(`📈 Tables testées: ${totalTables}`);
    console.log(`✅ Tables fonctionnelles: ${successfulTables}`);
    console.log(`❌ Tables en échec: ${totalTables - successfulTables}`);

    // Résumé final
    console.log('\n=== 🎯 Résumé final ===');
    
    if (results.cors) {
      console.log('✅ CORS configuré correctement');
    } else {
      console.log('❌ Problème CORS détecté');
    }

    if (successfulTables === totalTables) {
      console.log('✅ Toutes les tables sont fonctionnelles');
    } else {
      console.log('❌ Certaines tables ont des problèmes');
    }

    if (results.creation && results.creation.success) {
      console.log('✅ Création de données fonctionnelle');
    } else {
      console.log('❌ Problème lors de la création de données');
    }

    // Recommandations
    console.log('\n=== 💡 Recommandations ===');
    
    if (!results.cors) {
      console.log('🔧 Ajoutez la configuration CORS dans votre backend Spring Boot');
    }

    if (successfulTables < totalTables) {
      console.log('🔧 Vérifiez la configuration Hibernate (ddl-auto=create-drop)');
    }

    if (!results.creation || !results.creation.success) {
      console.log('🔧 Vérifiez les contrôleurs et les entités JPA');
    }

    if (results.cors && successfulTables === totalTables && results.creation && results.creation.success) {
      console.log('🎉 Backend entièrement fonctionnel !');
      console.log('🎉 Votre frontend peut maintenant communiquer avec le backend !');
    }

    return results;
  },

  // Nettoyage des données de test
  cleanup: async () => {
    console.log('🧹 Nettoyage des données de test...');
    
    try {
      // Supprimer les classes de test
      const classesResponse = await fetch('http://localhost:8084/api/classes');
      if (classesResponse.ok) {
        const classes = await classesResponse.json();
        for (const classe of classes) {
          if (classe.nom.includes('Validation')) {
            await fetch(`http://localhost:8084/api/classes/${classe.id}`, { method: 'DELETE' });
            console.log(`🗑️ Classe supprimée: ${classe.nom}`);
          }
        }
      }

      // Supprimer les matières de test
      const matieresResponse = await fetch('http://localhost:8084/api/matieres');
      if (matieresResponse.ok) {
        const matieres = await matieresResponse.json();
        for (const matiere of matieres) {
          if (matiere.nom.includes('Validation')) {
            await fetch(`http://localhost:8084/api/matieres/${matiere.id}`, { method: 'DELETE' });
            console.log(`🗑️ Matière supprimée: ${matiere.nom}`);
          }
        }
      }

      console.log('✅ Nettoyage terminé');
    } catch (error) {
      console.error('❌ Erreur lors du nettoyage:', error.message);
    }
  }
};

// Exposer les fonctions globalement
if (typeof window !== 'undefined') {
  window.BACKEND_VALIDATION = BACKEND_VALIDATION;
  console.log('🔧 Outils de validation disponibles:');
  console.log('- BACKEND_VALIDATION.testCORSFix()');
  console.log('- BACKEND_VALIDATION.testDatabaseTables()');
  console.log('- BACKEND_VALIDATION.testDataCreation()');
  console.log('- BACKEND_VALIDATION.runCompleteValidation()');
  console.log('- BACKEND_VALIDATION.cleanup()');
}

export default BACKEND_VALIDATION;
