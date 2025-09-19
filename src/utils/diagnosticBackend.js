// Outil de diagnostic complet pour le backend
// Utilisez ce script dans la console du navigateur (F12) pour diagnostiquer les problèmes

const BACKEND_DIAGNOSTIC = {
  // Configuration
  BASE_URL: 'http://localhost:8084/api',
  
  // Test de connexion basique
  testBasicConnection: async () => {
    console.log('🔍 Test de connexion basique...');
    try {
      const response = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/classes`);
      console.log('📊 Statut:', response.status, response.statusText);
      console.log('📋 Headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Données reçues:', data);
        return { success: true, status: response.status, data };
      } else {
        const errorText = await response.text();
        console.log('❌ Erreur response:', errorText);
        return { success: false, status: response.status, error: errorText };
      }
    } catch (error) {
      console.error('❌ Erreur de connexion:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Test des endpoints avec détails
  testEndpointsDetailed: async () => {
    console.log('🧪 Test détaillé des endpoints...');
    
    const endpoints = [
      { name: 'Classes', url: '/classes', method: 'GET' },
      { name: 'Matières', url: '/matieres', method: 'GET' },
      { name: 'Salles', url: '/salles', method: 'GET' },
      { name: 'Horaires', url: '/horaires', method: 'GET' },
      { name: 'Affectations', url: '/affectations', method: 'GET' },
      { name: 'Classes par niveau L1', url: '/classes/niveau/L1', method: 'GET' },
      { name: 'Matières par niveau L1', url: '/matieres/niveau/L1', method: 'GET' }
    ];

    const results = {};

    for (const endpoint of endpoints) {
      console.log(`\n🔍 Test de ${endpoint.name}...`);
      try {
        const startTime = Date.now();
        const response = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}${endpoint.url}`, {
          method: endpoint.method,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        const endTime = Date.now();

        const result = {
          success: response.ok,
          status: response.status,
          statusText: response.statusText,
          responseTime: endTime - startTime,
          headers: Object.fromEntries(response.headers.entries())
        };

        if (response.ok) {
          try {
            result.data = await response.json();
            console.log(`✅ ${endpoint.name}: ${response.status} (${result.responseTime}ms)`);
          } catch (parseError) {
            result.parseError = parseError.message;
            console.log(`⚠️ ${endpoint.name}: ${response.status} - Erreur parsing JSON`);
          }
        } else {
          try {
            result.errorText = await response.text();
            console.log(`❌ ${endpoint.name}: ${response.status} - ${result.errorText}`);
          } catch (textError) {
            result.textError = textError.message;
            console.log(`❌ ${endpoint.name}: ${response.status} - Impossible de lire le texte d'erreur`);
          }
        }

        results[endpoint.name] = result;
      } catch (error) {
        console.error(`❌ ${endpoint.name}: Erreur réseau - ${error.message}`);
        results[endpoint.name] = {
          success: false,
          error: error.message
        };
      }
    }

    return results;
  },

  // Test de création avec validation
  testCreateOperations: async () => {
    console.log('📝 Test des opérations de création...');
    
    // Test création classe
    const testClass = {
      nom: 'Test Classe Diagnostic',
      niveau: 'L1',
      nombreEtudiants: 25,
      blocPrefere: 'Bloc A',
      accessibiliteRequise: 'Aucune'
    };

    try {
      console.log('🔍 Test création classe...');
      const response = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/classes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(testClass)
      });

      console.log('📊 Statut création classe:', response.status, response.statusText);
      
      if (response.ok) {
        const createdClass = await response.json();
        console.log('✅ Classe créée:', createdClass);
        
        // Test création matière
        const testMatiere = {
          nom: 'Test Matière Diagnostic',
          code: 'DIAG101',
          dureeMinutes: 90,
          type: 'COURS',
          capacite: 25,
          professeur: 'Dr. Diagnostic',
          typeSalleRequise: 'SALLE',
          capaciteMinimale: 25,
          priorite: 'MOYENNE',
          classeId: createdClass.id,
          niveau: 'L1'
        };

        console.log('🔍 Test création matière...');
        const matiereResponse = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/matieres`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(testMatiere)
        });

        console.log('📊 Statut création matière:', matiereResponse.status, matiereResponse.statusText);
        
        if (matiereResponse.ok) {
          const createdMatiere = await matiereResponse.json();
          console.log('✅ Matière créée:', createdMatiere);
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

  // Test CORS
  testCORS: async () => {
    console.log('🌐 Test de la configuration CORS...');
    
    try {
      const response = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/classes`, {
        method: 'OPTIONS',
        headers: {
          'Origin': 'http://localhost:3000',
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'Content-Type'
        }
      });

      console.log('📊 CORS OPTIONS response:', response.status, response.statusText);
      console.log('📋 CORS Headers:');
      console.log('- Access-Control-Allow-Origin:', response.headers.get('Access-Control-Allow-Origin'));
      console.log('- Access-Control-Allow-Methods:', response.headers.get('Access-Control-Allow-Methods'));
      console.log('- Access-Control-Allow-Headers:', response.headers.get('Access-Control-Allow-Headers'));

      return {
        success: response.ok,
        status: response.status,
        allowOrigin: response.headers.get('Access-Control-Allow-Origin'),
        allowMethods: response.headers.get('Access-Control-Allow-Methods'),
        allowHeaders: response.headers.get('Access-Control-Allow-Headers')
      };
    } catch (error) {
      console.error('❌ Erreur test CORS:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Diagnostic complet
  runFullDiagnostic: async () => {
    console.log('🚀 Diagnostic complet du backend...');
    console.log('📍 URL du backend:', BACKEND_DIAGNOSTIC.BASE_URL);
    
    const results = {
      timestamp: new Date().toISOString(),
      backendUrl: BACKEND_DIAGNOSTIC.BASE_URL
    };

    // 1. Test de connexion basique
    console.log('\n=== 1. Test de connexion basique ===');
    results.basicConnection = await BACKEND_DIAGNOSTIC.testBasicConnection();

    // 2. Test CORS
    console.log('\n=== 2. Test CORS ===');
    results.cors = await BACKEND_DIAGNOSTIC.testCORS();

    // 3. Test des endpoints
    console.log('\n=== 3. Test des endpoints ===');
    results.endpoints = await BACKEND_DIAGNOSTIC.testEndpointsDetailed();

    // 4. Test des opérations de création
    console.log('\n=== 4. Test des opérations de création ===');
    results.createOperations = await BACKEND_DIAGNOSTIC.testCreateOperations();

    // Analyse des résultats
    console.log('\n=== 📊 Analyse des résultats ===');
    
    const failedEndpoints = Object.entries(results.endpoints).filter(([name, result]) => !result.success);
    const allEndpoints = Object.keys(results.endpoints).length;
    const successEndpoints = allEndpoints - failedEndpoints.length;

    console.log(`📈 Endpoints testés: ${allEndpoints}`);
    console.log(`✅ Endpoints réussis: ${successEndpoints}`);
    console.log(`❌ Endpoints échoués: ${failedEndpoints.length}`);

    if (failedEndpoints.length > 0) {
      console.log('\n❌ Endpoints en échec:');
      failedEndpoints.forEach(([name, result]) => {
        console.log(`- ${name}: ${result.status} - ${result.errorText || result.error || 'Erreur inconnue'}`);
      });
    }

    // Recommandations
    console.log('\n=== 💡 Recommandations ===');
    
    if (!results.basicConnection.success) {
      console.log('🔧 Problème de connexion de base:');
      console.log('   - Vérifiez que le serveur Spring Boot est démarré');
      console.log('   - Vérifiez le port 8084');
      console.log('   - Vérifiez les logs du serveur');
    }

    if (results.cors && !results.cors.success) {
      console.log('🌐 Problème CORS détecté:');
      console.log('   - Ajoutez la configuration CORS dans votre backend');
      console.log('   - Vérifiez les headers Access-Control-Allow-*');
    }

    if (failedEndpoints.length > 0) {
      console.log('🔧 Problèmes d\'endpoints détectés:');
      console.log('   - Vérifiez que vos contrôleurs Spring Boot existent');
      console.log('   - Vérifiez les mappings @RequestMapping');
      console.log('   - Vérifiez la configuration des entités JPA');
      console.log('   - Vérifiez les logs du serveur pour les erreurs 400');
    }

    return results;
  },

  // Nettoyage des données de test
  cleanup: async () => {
    console.log('🧹 Nettoyage des données de test...');
    
    try {
      // Supprimer les classes de test
      const classesResponse = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/classes`);
      if (classesResponse.ok) {
        const classes = await classesResponse.json();
        for (const classe of classes) {
          if (classe.nom.includes('Diagnostic')) {
            await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/classes/${classe.id}`, { method: 'DELETE' });
            console.log(`🗑️ Classe supprimée: ${classe.nom}`);
          }
        }
      }

      // Supprimer les matières de test
      const matieresResponse = await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/matieres`);
      if (matieresResponse.ok) {
        const matieres = await matieresResponse.json();
        for (const matiere of matieres) {
          if (matiere.nom.includes('Diagnostic')) {
            await fetch(`${BACKEND_DIAGNOSTIC.BASE_URL}/matieres/${matiere.id}`, { method: 'DELETE' });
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
  window.BACKEND_DIAGNOSTIC = BACKEND_DIAGNOSTIC;
  console.log('🔧 Outils de diagnostic disponibles:');
  console.log('- BACKEND_DIAGNOSTIC.testBasicConnection()');
  console.log('- BACKEND_DIAGNOSTIC.testEndpointsDetailed()');
  console.log('- BACKEND_DIAGNOSTIC.testCreateOperations()');
  console.log('- BACKEND_DIAGNOSTIC.testCORS()');
  console.log('- BACKEND_DIAGNOSTIC.runFullDiagnostic()');
  console.log('- BACKEND_DIAGNOSTIC.cleanup()');
}

export default BACKEND_DIAGNOSTIC;
