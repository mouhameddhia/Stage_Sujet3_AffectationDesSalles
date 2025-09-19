# 🔧 Guide de Résolution des Erreurs 400 - Backend Spring Boot

## 🚨 **Problème Identifié**

Vous rencontrez des erreurs **400 (Bad Request)** sur tous les endpoints de votre backend :
- `GET /api/classes` → 400
- `GET /api/matieres` → 400
- `GET /api/salles` → 400
- `GET /api/matieres/niveau/L1` → 400

## 🔍 **Diagnostic Automatique**

Ouvrez la console du navigateur (F12) et exécutez :

```javascript
// Diagnostic complet automatique
BACKEND_DIAGNOSTIC.runFullDiagnostic()

// Ou tests individuels
BACKEND_DIAGNOSTIC.testBasicConnection()
BACKEND_DIAGNOSTIC.testEndpointsDetailed()
BACKEND_DIAGNOSTIC.testCORS()
```

## 🛠️ **Solutions par Ordre de Priorité**

### **1. Vérification du Serveur Spring Boot**

#### **Étape 1 : Vérifiez que le serveur est démarré**
```bash
# Dans le terminal où vous avez démarré Spring Boot
# Vous devriez voir :
# "Started Application in X.XXX seconds"
# "Tomcat started on port(s): 8084 (http)"
```

#### **Étape 2 : Vérifiez les logs d'erreur**
```bash
# Regardez les logs du serveur pour des erreurs comme :
# - "Error creating bean"
# - "Table doesn't exist"
# - "Column not found"
# - "Invalid mapping"
```

### **2. Configuration CORS**

#### **Problème CORS détecté**
Ajoutez cette configuration dans votre backend Spring Boot :

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

**Ou avec @CrossOrigin :**
```java
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class ClassesController {
    // vos méthodes
}
```

### **3. Vérification des Contrôleurs**

#### **Problème : Contrôleurs manquants ou mal configurés**

Vérifiez que vous avez bien ces contrôleurs dans votre backend :

```java
@RestController
@RequestMapping("/api")
public class ClassesController {
    
    @GetMapping("/classes")
    public ResponseEntity<List<Classe>> getAllClasses() {
        // votre logique
    }
    
    @GetMapping("/classes/niveau/{niveau}")
    public ResponseEntity<List<Classe>> getClassesByNiveau(@PathVariable String niveau) {
        // votre logique
    }
}

@RestController
@RequestMapping("/api")
public class MatieresController {
    
    @GetMapping("/matieres")
    public ResponseEntity<List<Matiere>> getAllMatieres() {
        // votre logique
    }
    
    @GetMapping("/matieres/niveau/{niveau}")
    public ResponseEntity<List<Matiere>> getMatieresByNiveau(@PathVariable String niveau) {
        // votre logique
    }
}
```

### **4. Vérification des Entités JPA**

#### **Problème : Entités mal configurées**

Vérifiez vos entités JPA :

```java
@Entity
@Table(name = "classes")
public class Classe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "nom")
    private String nom;
    
    @Column(name = "niveau")
    private String niveau;
    
    // autres champs...
}

@Entity
@Table(name = "matieres")
public class Matiere {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "nom")
    private String nom;
    
    @Column(name = "niveau")
    private String niveau;
    
    // autres champs...
}
```

### **5. Vérification de la Base de Données**

#### **Problème : Tables manquantes ou mal configurées**

Vérifiez votre `application.properties` :

```properties
# Configuration de la base de données
spring.datasource.url=jdbc:mysql://localhost:3306/votre_base
spring.datasource.username=votre_username
spring.datasource.password=votre_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect

# Logs SQL pour debug
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE
```

### **6. Test de Connexion Directe**

#### **Test avec curl ou Postman**

```bash
# Test direct de l'API
curl -X GET http://localhost:8084/api/classes
curl -X GET http://localhost:8084/api/matieres
curl -X GET http://localhost:8084/api/salles

# Test avec headers
curl -X GET http://localhost:8084/api/classes \
  -H "Content-Type: application/json" \
  -H "Accept: application/json"
```

## 🔧 **Solutions Rapides**

### **Solution 1 : Redémarrage Complet**
```bash
# 1. Arrêtez le serveur Spring Boot (Ctrl+C)
# 2. Nettoyez et recompilez
./mvnw clean compile
# 3. Redémarrez
./mvnw spring-boot:run
```

### **Solution 2 : Vérification des Dépendances**
Vérifiez votre `pom.xml` :

```xml
<dependencies>
    <!-- Spring Boot Starter Web -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- Spring Boot Starter Data JPA -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    
    <!-- MySQL Connector -->
    <dependency>
        <groupId>mysql</groupId>
        <artifactId>mysql-connector-java</artifactId>
        <scope>runtime</scope>
    </dependency>
</dependencies>
```

### **Solution 3 : Configuration de Port**
Vérifiez que votre serveur écoute bien sur le port 8084 :

```properties
# application.properties
server.port=8084
```

## 📊 **Diagnostic Avancé**

### **Utilisez les outils de diagnostic intégrés**

```javascript
// Dans la console du navigateur (F12)

// 1. Diagnostic complet
BACKEND_DIAGNOSTIC.runFullDiagnostic()

// 2. Test spécifique des endpoints
BACKEND_DIAGNOSTIC.testEndpointsDetailed()

// 3. Test CORS
BACKEND_DIAGNOSTIC.testCORS()

// 4. Test des opérations de création
BACKEND_DIAGNOSTIC.testCreateOperations()
```

### **Vérifiez les logs du serveur**

Dans les logs Spring Boot, cherchez :
- `ERROR` : Erreurs critiques
- `WARN` : Avertissements
- `DEBUG` : Informations de debug
- `SQL` : Requêtes SQL générées

## 🎯 **Checklist de Vérification**

- [ ] Serveur Spring Boot démarré sur le port 8084
- [ ] Configuration CORS correcte
- [ ] Contrôleurs Spring Boot existants
- [ ] Entités JPA bien configurées
- [ ] Base de données accessible
- [ ] Tables créées dans la base
- [ ] Dépendances Maven correctes
- [ ] Pas d'erreurs dans les logs du serveur

## 🚀 **Test de Validation**

Après avoir appliqué les corrections :

```javascript
// Test de validation
BACKEND_DIAGNOSTIC.testBasicConnection()
  .then(result => {
    if (result.success) {
      console.log('✅ Backend fonctionnel !');
    } else {
      console.log('❌ Problème persistant:', result.error);
    }
  });
```

## 📞 **Support**

Si le problème persiste après avoir appliqué toutes ces solutions :

1. **Vérifiez les logs complets** du serveur Spring Boot
2. **Testez avec Postman** pour isoler le problème
3. **Vérifiez la configuration** de votre base de données
4. **Consultez la documentation** Spring Boot officielle

---

**Note :** Les erreurs 400 indiquent généralement un problème côté serveur (configuration, entités, contrôleurs) plutôt qu'un problème de connexion réseau.
