# 🔧 Guide de Dépannage - Connexion Backend

## 🚨 Problème de Connexion au Backend

Si vous rencontrez l'erreur : `"Erreur de connexion au backend: Assurez-vous que votre serveur Spring Boot est démarré sur le port 8084"`, suivez ce guide de dépannage.

## ✅ Vérifications Préliminaires

### 1. **Serveur Spring Boot**
```bash
# Vérifiez que votre serveur Spring Boot est démarré
# Vous devriez voir dans les logs :
# "Started Application in X.XXX seconds"
```

### 2. **Port 8084**
```bash
# Vérifiez que le port 8084 est bien utilisé
netstat -an | grep 8084
# ou
lsof -i :8084
```

### 3. **URL du Backend**
- **Frontend** : `http://localhost:3000` (React)
- **Backend** : `http://localhost:8084` (Spring Boot)
- **API Endpoint** : `http://localhost:8084/api`

## 🔍 Diagnostic Détaillé

### Étape 1 : Test de Connexion Basique
```bash
# Testez directement l'API avec curl
curl -X GET http://localhost:8084/api/classes
```

**Réponse attendue :**
```json
[]  // ou un tableau de classes
```

### Étape 2 : Vérification CORS
Assurez-vous que votre backend Spring Boot a la configuration CORS appropriée :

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

### Étape 3 : Vérification des Endpoints
Testez chaque endpoint individuellement :

```bash
# Classes
curl http://localhost:8084/api/classes

# Matières
curl http://localhost:8084/api/matieres

# Test avec données
curl -X POST http://localhost:8084/api/classes \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test","niveau":"L1","nombreEtudiants":30}'
```

## 🛠️ Solutions Courantes

### Problème 1 : Serveur non démarré
**Symptôme :** `Failed to fetch` ou `Connection refused`

**Solution :**
```bash
# Démarrez votre serveur Spring Boot
./mvnw spring-boot:run
# ou
java -jar target/your-app.jar
```

### Problème 2 : Port incorrect
**Symptôme :** `Connection refused` sur un port différent

**Solution :**
1. Vérifiez `application.properties` :
```properties
server.port=8084
```

2. Ou modifiez la configuration dans le frontend :
```javascript
// src/config/api.js
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8084/api', // Vérifiez ce port
  // ...
};
```

### Problème 3 : Erreur CORS
**Symptôme :** `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solution :**
1. Ajoutez la configuration CORS dans votre backend
2. Redémarrez le serveur Spring Boot
3. Videz le cache du navigateur

### Problème 4 : Endpoint inexistant
**Symptôme :** `404 Not Found`

**Solution :**
1. Vérifiez que vos contrôleurs Spring Boot existent
2. Vérifiez les mappings `@RequestMapping`
3. Testez avec Postman ou curl

## 🔧 Outils de Diagnostic

### 1. **Composant de Test Intégré**
Le frontend inclut un composant de test automatique qui vérifie :
- Connexion au backend
- Endpoints principaux
- Temps de réponse
- Erreurs spécifiques

### 2. **Console du Navigateur**
Ouvrez les outils de développement (F12) et vérifiez :
- **Network** : Requêtes HTTP
- **Console** : Erreurs JavaScript
- **Application** : Cache et cookies

### 3. **Logs Spring Boot**
Vérifiez les logs de votre serveur pour :
- Erreurs de démarrage
- Requêtes reçues
- Erreurs de base de données

## 📋 Checklist de Vérification

- [ ] Serveur Spring Boot démarré
- [ ] Port 8084 accessible
- [ ] Configuration CORS correcte
- [ ] Endpoints API fonctionnels
- [ ] Base de données connectée
- [ ] Frontend sur le port 3000
- [ ] Pas d'erreurs dans la console
- [ ] Requêtes HTTP réussies

## 🚀 Test Rapide

1. **Démarrez le backend :**
```bash
cd backend
./mvnw spring-boot:run
```

2. **Démarrez le frontend :**
```bash
cd frontend
npm start
```

3. **Testez la connexion :**
```bash
curl http://localhost:8084/api/classes
```

4. **Vérifiez dans le navigateur :**
- Allez sur `http://localhost:3000`
- Ouvrez la page "Classes & Matières"
- Vérifiez le composant de test de connexion

## 📞 Support

Si le problème persiste :

1. **Vérifiez les logs complets** du serveur Spring Boot
2. **Testez avec Postman** pour isoler le problème
3. **Vérifiez la configuration** de votre base de données
4. **Consultez la documentation** Spring Boot officielle

## 🔄 Redémarrage Complet

Si rien ne fonctionne, essayez un redémarrage complet :

```bash
# 1. Arrêtez tous les services
# 2. Videz le cache
npm cache clean --force
# 3. Redémarrez le backend
./mvnw spring-boot:run
# 4. Redémarrez le frontend
npm start
```

---

**Note :** Ce guide couvre les problèmes les plus courants. Pour des problèmes spécifiques, consultez les logs détaillés et la documentation de votre stack technique.
