// ========================================
// BACKEND COMPREHENSIVE TEST SCRIPT
// ========================================
// Run this in your browser console to test all backend functionality

const BASE_URL = 'http://localhost:8085/api';

// Test utilities
const testUtils = {
    log: (message, data = null) => {
        console.log(`🔍 ${message}`);
        if (data) console.log(data);
        console.log('---');
    },
    
    error: (message, error = null) => {
        console.error(`❌ ${message}`);
        if (error) console.error(error);
        console.log('---');
    },
    
    success: (message, data = null) => {
        console.log(`✅ ${message}`);
        if (data) console.log(data);
        console.log('---');
    }
};

// Test all endpoints systematically
async function runComprehensiveTests() {
    console.log('🚀 STARTING COMPREHENSIVE BACKEND TESTS');
    console.log('=====================================');
    
    try {
        // Test 1: Basic connectivity
        await testBasicConnectivity();
        
        // Test 2: Classes CRUD
        await testClassesCRUD();
        
        // Test 3: Matieres CRUD
        await testMatieresCRUD();
        
        // Test 4: Horaires CRUD
        await testHorairesCRUD();
        
        // Test 5: Salles CRUD
        await testSallesCRUD();
        
        // Test 6: Affectations CRUD
        await testAffectationsCRUD();
        
        // Test 7: Database endpoints
        await testDatabaseEndpoints();
        
        // Test 8: Advanced queries
        await testAdvancedQueries();
        
        console.log('🎉 ALL TESTS COMPLETED!');
        
    } catch (error) {
        testUtils.error('Test suite failed', error);
    }
}

// Test 1: Basic connectivity
async function testBasicConnectivity() {
    testUtils.log('Testing basic connectivity...');
    
    try {
        // Test server is running
        const response = await fetch(`${BASE_URL}/classes/test`);
        if (response.ok) {
            testUtils.success('Server is running and responding');
        } else {
            testUtils.error('Server test failed', response.status);
        }
    } catch (error) {
        testUtils.error('Connectivity test failed', error);
    }
}

// Test 2: Classes CRUD
async function testClassesCRUD() {
    testUtils.log('Testing Classes CRUD operations...');
    
    try {
        // GET all classes
        const getAllResponse = await fetch(`${BASE_URL}/classes`);
        if (getAllResponse.ok) {
            const classes = await getAllResponse.json();
            testUtils.success(`Retrieved ${classes.length} classes`, classes);
        } else {
            testUtils.error('Failed to get classes', getAllResponse.status);
        }
        
        // POST create class
        const newClass = {
            nom: "Test Class",
            niveau: "TEST",
            nombreEtudiants: 25
        };
        
        const createResponse = await fetch(`${BASE_URL}/classes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newClass)
        });
        
        if (createResponse.ok) {
            const createdClass = await createResponse.json();
            testUtils.success('Class created successfully', createdClass);
            
            // Test GET by ID
            const getByIdResponse = await fetch(`${BASE_URL}/classes/${createdClass.id}`);
            if (getByIdResponse.ok) {
                const retrievedClass = await getByIdResponse.json();
                testUtils.success('Class retrieved by ID', retrievedClass);
            }
            
            // Test PUT update
            const updatedClass = { ...createdClass, nombreEtudiants: 30 };
            const updateResponse = await fetch(`${BASE_URL}/classes/${createdClass.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedClass)
            });
            
            if (updateResponse.ok) {
                testUtils.success('Class updated successfully');
            }
            
            // Test DELETE
            const deleteResponse = await fetch(`${BASE_URL}/classes/${createdClass.id}`, {
                method: 'DELETE'
            });
            
            if (deleteResponse.ok) {
                testUtils.success('Class deleted successfully');
            }
            
        } else {
            const errorText = await createResponse.text();
            testUtils.error('Failed to create class', { status: createResponse.status, error: errorText });
        }
        
    } catch (error) {
        testUtils.error('Classes CRUD test failed', error);
    }
}

// Test 3: Matieres CRUD
async function testMatieresCRUD() {
    testUtils.log('Testing Matieres CRUD operations...');
    
    try {
        // GET all matieres
        const getAllResponse = await fetch(`${BASE_URL}/matieres`);
        if (getAllResponse.ok) {
            const matieres = await getAllResponse.json();
            testUtils.success(`Retrieved ${matieres.length} matieres`, matieres);
        } else {
            testUtils.error('Failed to get matieres', getAllResponse.status);
        }
        
        // POST create matiere
        const newMatiere = {
            nom: "Test Matiere",
            code: "TEST101",
            dureeMinutes: 90,
            type: "COURS",
            niveau: "TEST",
            capacite: 25,
            professeur: "Test Professor",
            typeSalleRequise: "STANDARD",
            capaciteMinimale: 20,
            priorite: 1
        };
        
        const createResponse = await fetch(`${BASE_URL}/matieres`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newMatiere)
        });
        
        if (createResponse.ok) {
            const createdMatiere = await createResponse.json();
            testUtils.success('Matiere created successfully', createdMatiere);
            
            // Test advanced queries
            const byTypeResponse = await fetch(`${BASE_URL}/matieres/type/COURS`);
            if (byTypeResponse.ok) {
                const byType = await byTypeResponse.json();
                testUtils.success(`Found ${byType.length} matieres of type COURS`);
            }
            
            // Clean up
            await fetch(`${BASE_URL}/matieres/${createdMatiere.id}`, { method: 'DELETE' });
            
        } else {
            const errorText = await createResponse.text();
            testUtils.error('Failed to create matiere', { status: createResponse.status, error: errorText });
        }
        
    } catch (error) {
        testUtils.error('Matieres CRUD test failed', error);
    }
}

// Test 4: Horaires CRUD
async function testHorairesCRUD() {
    testUtils.log('Testing Horaires CRUD operations...');
    
    try {
        // GET all horaires
        const getAllResponse = await fetch(`${BASE_URL}/horaires`);
        if (getAllResponse.ok) {
            const horaires = await getAllResponse.json();
            testUtils.success(`Retrieved ${horaires.length} horaires`, horaires);
        } else {
            testUtils.error('Failed to get horaires', getAllResponse.status);
        }
        
        // POST create horaire
        const newHoraire = {
            date: "2024-01-15",
            jourSemaine: "LUNDI",
            heureDebut: "08:00:00",
            heureFin: "10:00:00"
        };
        
        const createResponse = await fetch(`${BASE_URL}/horaires`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newHoraire)
        });
        
        if (createResponse.ok) {
            const createdHoraire = await createResponse.json();
            testUtils.success('Horaire created successfully', createdHoraire);
            
            // Test check overlap
            const overlapResponse = await fetch(`${BASE_URL}/horaires/check-overlap`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newHoraire)
            });
            
            if (overlapResponse.ok) {
                const hasOverlap = await overlapResponse.json();
                testUtils.success(`Overlap check result: ${hasOverlap}`);
            }
            
            // Clean up
            await fetch(`${BASE_URL}/horaires/${createdHoraire.id}`, { method: 'DELETE' });
            
        } else {
            const errorText = await createResponse.text();
            testUtils.error('Failed to create horaire', { status: createResponse.status, error: errorText });
            
            // Check for validation errors
            if (createResponse.headers.get('X-Error')) {
                testUtils.error('Backend validation error', createResponse.headers.get('X-Error'));
            }
        }
        
    } catch (error) {
        testUtils.error('Horaires CRUD test failed', error);
    }
}

// Test 5: Salles CRUD
async function testSallesCRUD() {
    testUtils.log('Testing Salles endpoints...');
    
    try {
        // GET all salles
        const getAllResponse = await fetch(`${BASE_URL}/salles`);
        if (getAllResponse.ok) {
            const salles = await getAllResponse.json();
            testUtils.success(`Retrieved ${salles.length} salles`, salles);
        } else {
            testUtils.error('Failed to get salles', getAllResponse.status);
        }
        
        // Test advanced queries
        const byTypeResponse = await fetch(`${BASE_URL}/salles/type/STANDARD`);
        if (byTypeResponse.ok) {
            const byType = await byTypeResponse.json();
            testUtils.success(`Found ${byType.length} salles of type STANDARD`);
        }
        
    } catch (error) {
        testUtils.error('Salles test failed', error);
    }
}

// Test 6: Affectations CRUD
async function testAffectationsCRUD() {
    testUtils.log('Testing Affectations CRUD operations...');
    
    try {
        // GET all affectations
        const getAllResponse = await fetch(`${BASE_URL}/affectations`);
        if (getAllResponse.ok) {
            const affectations = await getAllResponse.json();
            testUtils.success(`Retrieved ${affectations.length} affectations`, affectations);
        } else {
            testUtils.error('Failed to get affectations', getAllResponse.status);
        }
        
        // Test advanced queries
        const byStatusResponse = await fetch(`${BASE_URL}/affectations/status/PENDING`);
        if (byStatusResponse.ok) {
            const byStatus = await byStatusResponse.json();
            testUtils.success(`Found ${byStatus.length} affectations with status PENDING`);
        }
        
    } catch (error) {
        testUtils.error('Affectations test failed', error);
    }
}

// Test 7: Database endpoints
async function testDatabaseEndpoints() {
    testUtils.log('Testing Database management endpoints...');
    
    try {
        // Test status
        const statusResponse = await fetch(`${BASE_URL}/database/status`);
        if (statusResponse.ok) {
            const status = await statusResponse.json();
            testUtils.success('Database status retrieved', status);
        }
        
        // Test statistics
        const statsResponse = await fetch(`${BASE_URL}/database/statistiques`);
        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            testUtils.success('Database statistics retrieved', stats);
        }
        
    } catch (error) {
        testUtils.error('Database endpoints test failed', error);
    }
}

// Test 8: Advanced queries
async function testAdvancedQueries() {
    testUtils.log('Testing advanced query endpoints...');
    
    try {
        // Test matieres by niveau
        const byNiveauResponse = await fetch(`${BASE_URL}/matieres/niveau/L1`);
        if (byNiveauResponse.ok) {
            const byNiveau = await byNiveauResponse.json();
            testUtils.success(`Found ${byNiveau.length} matieres for niveau L1`);
        }
        
        // Test affectations by type
        const byTypeResponse = await fetch(`${BASE_URL}/affectations/type/COURS`);
        if (byTypeResponse.ok) {
            const byType = await byTypeResponse.json();
            testUtils.success(`Found ${byType.length} affectations of type COURS`);
        }
        
    } catch (error) {
        testUtils.error('Advanced queries test failed', error);
    }
}

// Quick test functions for specific issues
async function testHoraireCreation() {
    testUtils.log('Testing Horaire creation specifically...');
    
    const testHoraire = {
        date: "2024-01-15",
        jourSemaine: "LUNDI",
        heureDebut: "08:00:00",
        heureFin: "10:00:00"
    };
    
    try {
        const response = await fetch(`${BASE_URL}/horaires`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testHoraire)
        });
        
        testUtils.log(`Response status: ${response.status}`);
        testUtils.log(`Response headers:`, Object.fromEntries(response.headers.entries()));
        
        if (response.ok) {
            const result = await response.json();
            testUtils.success('Horaire created successfully', result);
        } else {
            const errorText = await response.text();
            testUtils.error('Horaire creation failed', { status: response.status, error: errorText });
        }
        
    } catch (error) {
        testUtils.error('Horaire creation test failed', error);
    }
}

async function testAffectationCreation() {
    testUtils.log('Testing Affectation creation specifically...');
    
    // First create required entities
    const testClass = { nom: "Test Class", niveau: "TEST", nombreEtudiants: 25 };
    const testMatiere = { nom: "Test Matiere", code: "TEST101", dureeMinutes: 90, type: "COURS", niveau: "TEST", capacite: 25, professeur: "Test Professor" };
    const testHoraire = { date: "2024-01-15", jourSemaine: "LUNDI", heureDebut: "08:00:00", heureFin: "10:00:00" };
    
    try {
        // Create class
        const classResponse = await fetch(`${BASE_URL}/classes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testClass)
        });
        
        if (!classResponse.ok) {
            testUtils.error('Failed to create test class');
            return;
        }
        
        const createdClass = await classResponse.json();
        
        // Create matiere
        const matiereResponse = await fetch(`${BASE_URL}/matieres`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...testMatiere, classeId: createdClass.id })
        });
        
        if (!matiereResponse.ok) {
            testUtils.error('Failed to create test matiere');
            return;
        }
        
        const createdMatiere = await matiereResponse.json();
        
        // Create horaire
        const horaireResponse = await fetch(`${BASE_URL}/horaires`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testHoraire)
        });
        
        if (!horaireResponse.ok) {
            testUtils.error('Failed to create test horaire');
            return;
        }
        
        const createdHoraire = await horaireResponse.json();
        
        // Now create affectation
        const testAffectation = {
            classeId: createdClass.id,
            matiereId: createdMatiere.id,
            horaireId: createdHoraire.id,
            status: "PENDING",
            estReunion: false,
            typeAffectation: "COURS"
        };
        
        const affectationResponse = await fetch(`${BASE_URL}/affectations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testAffectation)
        });
        
        if (affectationResponse.ok) {
            const createdAffectation = await affectationResponse.json();
            testUtils.success('Affectation created successfully', createdAffectation);
        } else {
            const errorText = await affectationResponse.text();
            testUtils.error('Affectation creation failed', { status: affectationResponse.status, error: errorText });
        }
        
        // Clean up
        await fetch(`${BASE_URL}/affectations/${createdAffectation.id}`, { method: 'DELETE' });
        await fetch(`${BASE_URL}/horaires/${createdHoraire.id}`, { method: 'DELETE' });
        await fetch(`${BASE_URL}/matieres/${createdMatiere.id}`, { method: 'DELETE' });
        await fetch(`${BASE_URL}/classes/${createdClass.id}`, { method: 'DELETE' });
        
    } catch (error) {
        testUtils.error('Affectation creation test failed', error);
    }
}

// Export functions for console use
window.backendTests = {
    runAll: runComprehensiveTests,
    testHoraireCreation,
    testAffectationCreation,
    testClasses: testClassesCRUD,
    testMatieres: testMatieresCRUD,
    testHoraires: testHorairesCRUD,
    testAffectations: testAffectationsCRUD
};

console.log('🚀 Backend test functions loaded!');
console.log('Available functions:');
console.log('- backendTests.runAll() - Run all tests');
console.log('- backendTests.testHoraireCreation() - Test horaire creation');
console.log('- backendTests.testAffectationCreation() - Test affectation creation');
console.log('- backendTests.testClasses() - Test classes CRUD');
console.log('- backendTests.testMatieres() - Test matieres CRUD');
console.log('- backendTests.testHoraires() - Test horaires CRUD');
console.log('- backendTests.testAffectations() - Test affectations CRUD');
