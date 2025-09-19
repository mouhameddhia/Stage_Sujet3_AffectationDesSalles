// Test Backend Connection and API Endpoints
// Run this in your browser console to test backend connectivity

const BASE_URL = 'http://localhost:8085/api';

// Test basic connectivity
export const testBackendConnection = async () => {
  console.log('🔍 Testing backend connection...');
  
  try {
    // Test basic connectivity
    const response = await fetch(`${BASE_URL}/classes/test`);
    if (response.ok) {
      console.log('✅ Backend is reachable');
    } else {
      console.log('❌ Backend responded with error:', response.status);
    }
  } catch (error) {
    console.log('❌ Cannot reach backend:', error.message);
  }
};

// Test specific endpoints
export const testEndpoints = async () => {
  console.log('🧪 Testing specific endpoints...');
  
  const endpoints = [
    '/classes',
    '/matieres', 
    '/horaires',
    '/affectations',
    '/salles'
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`Testing ${endpoint}...`);
      const response = await fetch(`${BASE_URL}${endpoint}`);
      console.log(`${endpoint}: ${response.status} ${response.statusText}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`${endpoint} data:`, data);
      } else {
        try {
          const errorData = await response.json();
          console.log(`${endpoint} error:`, errorData);
        } catch (e) {
          console.log(`${endpoint} error: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      console.log(`${endpoint} failed:`, error.message);
    }
  }
};

// Test horaire creation
export const testHoraireCreation = async () => {
  console.log('⏰ Testing horaire creation...');
  
  const testHoraire = {
    jourSemaine: 'LUNDI',
    heureDebut: '08:00:00',
    heureFin: '10:00:00',
    date: new Date().toISOString().split('T')[0]
  };
  
  try {
    const response = await fetch(`${BASE_URL}/horaires`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testHoraire),
    });
    
    console.log('Horaire creation response:', response.status, response.statusText);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Horaire created successfully:', data);
    } else {
      const errorData = await response.json();
      console.log('❌ Horaire creation failed:', errorData);
    }
  } catch (error) {
    console.log('❌ Horaire creation error:', error.message);
  }
};

// Test affectation creation
export const testAffectationCreation = async () => {
  console.log('📋 Testing affectation creation...');
  
  // First create a test horaire
  const testHoraire = {
    jourSemaine: 'LUNDI',
    heureDebut: '08:00:00',
    heureFin: '10:00:00',
    date: new Date().toISOString().split('T')[0]
  };
  
  try {
    // Create horaire
    const horaireResponse = await fetch(`${BASE_URL}/horaires`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testHoraire),
    });
    
    if (!horaireResponse.ok) {
      console.log('❌ Cannot create test horaire for affectation test');
      return;
    }
    
    const horaire = await horaireResponse.json();
    console.log('✅ Test horaire created:', horaire);
    
    // Now create affectation
    const testAffectation = {
      classeId: 1, // Assuming you have a class with ID 1
      matiereId: 1, // Assuming you have a matiere with ID 1
      horaireId: horaire.id,
      salleId: null,
      date: new Date().toISOString().split('T')[0],
      status: 'PENDING',
      estReunion: false,
      typeAffectation: 'COURS'
    };
    
    const affectationResponse = await fetch(`${BASE_URL}/affectations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testAffectation),
    });
    
    console.log('Affectation creation response:', affectationResponse.status, affectationResponse.statusText);
    
    if (affectationResponse.ok) {
      const data = await affectationResponse.json();
      console.log('✅ Affectation created successfully:', data);
    } else {
      const errorData = await affectationResponse.json();
      console.log('❌ Affectation creation failed:', errorData);
    }
  } catch (error) {
    console.log('❌ Affectation creation error:', error.message);
  }
};

// Run all tests
export const runAllTests = async () => {
  console.log('🚀 Running all backend tests...');
  console.log('=====================================');
  
  await testBackendConnection();
  console.log('-------------------------------------');
  
  await testEndpoints();
  console.log('-------------------------------------');
  
  await testHoraireCreation();
  console.log('-------------------------------------');
  
  await testAffectationCreation();
  console.log('=====================================');
  console.log('✅ All tests completed!');
};

// Make functions available globally for console testing
if (typeof window !== 'undefined') {
  window.testBackendConnection = testBackendConnection;
  window.testEndpoints = testEndpoints;
  window.testHoraireCreation = testHoraireCreation;
  window.testAffectationCreation = testAffectationCreation;
  window.runAllTests = runAllTests;
  
  console.log('🔧 Backend testing utilities loaded!');
  console.log('Available functions:');
  console.log('- testBackendConnection()');
  console.log('- testEndpoints()');
  console.log('- testHoraireCreation()');
  console.log('- testAffectationCreation()');
  console.log('- runAllTests()');
}
