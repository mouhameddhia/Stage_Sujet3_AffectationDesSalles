# Authentication Service Microservice

This is the Authentication and User Management microservice for the room allocation system. It handles user registration, authentication, and user management operations.

## Features

- User registration and authentication
- JWT token generation and validation
- User management (CRUD operations)
- Password hashing and validation
- Role-based access control

## Technology Stack

- **Spring Boot 3.5.3**
- **Spring Security**
- **Spring Data JPA**
- **PostgreSQL Database**
- **JWT (JSON Web Tokens)**

## Database Configuration

The service uses PostgreSQL with the following configuration:
- Database: `auth_service_db`
- Port: `3306`
- Username: `postgres`
- Password: `0000`

## API Endpoints

### Base URL: `http://localhost:8081/api`

#### Authentication Endpoints

**POST /api/auth/signup**
```json
{
  "nom": "John Doe",
  "email": "john@example.com",
  "motDePasse": "password123",
  "role": "user"
}
```

**POST /api/auth/login**
```json
{
  "email": "john@example.com",
  "motDePasse": "password123"
}
```

**GET /api/auth/test**
- Test endpoint to verify authentication

**POST /api/auth/test-json**
- Test JSON parsing

#### User Management Endpoints

**GET /api/users**
- Get all users (requires authentication)

**GET /api/users/{id}**
- Get user by ID (requires authentication)

**POST /api/users**
- Create a new user (requires authentication)

**PUT /api/users/{id}**
- Update a user (requires authentication)

**DELETE /api/users/{id}**
- Delete a user (requires authentication)

## Running the Service

1. **Prerequisites:**
   - Java 17 or higher
   - PostgreSQL 12 or higher
   - Gradle 7.0 or higher

2. **Database Setup:**
   ```sql
   CREATE DATABASE auth_service_db;
   ```

3. **Build the project:**
   ```bash
   ./gradlew build
   ```

4. **Run the service:**
   ```bash
   ./gradlew bootRun
   ```

   Or run the JAR file:
   ```bash
   java -jar build/libs/auth-service-0.0.1-SNAPSHOT.jar
   ```

5. **Access the service:**
   - Service URL: `http://localhost:8081`
   - Test endpoint: `http://localhost:8081/api/auth/test`

## Configuration

The service configuration is in `src/main/resources/application.properties`:

- **Server Port:** 8081
- **Database:** PostgreSQL (auth_service_db)
- **JPA:** Hibernate with auto-update
- **JWT:** Token generation and validation
- **Security:** Spring Security with JWT authentication

## Security

- **Password Hashing:** BCrypt password encoder
- **JWT Tokens:** Stateless authentication
- **CORS:** Configured for cross-origin requests
- **Role-based Access:** Admin and User roles

## Project Structure

```
src/main/java/com/authservice/
├── controller/          # REST controllers
│   ├── AuthController.java
│   └── UserController.java
├── service/            # Business logic
│   ├── AuthService.java
│   ├── AuthServiceImpl.java
│   ├── UserService.java
│   └── UserServiceImpl.java
├── repository/         # Data access layer
│   └── UserRepository.java
├── model/              # Entity classes
│   └── User.java
├── dto/                # Data transfer objects
│   ├── AuthResponse.java
│   ├── LoginRequest.java
│   └── SignupRequest.java
├── security/           # Security components
│   ├── JwtAuthenticationFilter.java
│   └── JwtUtil.java
├── config/             # Configuration classes
│   └── SecurityConfig.java
└── exception/          # Exception handling
    ├── BadRequestException.java
    ├── ConflictException.java
    └── GlobalExceptionHandler.java
```

## Testing

### Manual Testing

1. **Test Registration:**
   ```bash
   curl -X POST http://localhost:8081/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{
       "nom": "Test User",
       "email": "test@example.com",
       "motDePasse": "password123",
       "role": "user"
     }'
   ```

2. **Test Login:**
   ```bash
   curl -X POST http://localhost:8081/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "motDePasse": "password123"
     }'
   ```

3. **Test Protected Endpoint:**
   ```bash
   curl -X GET http://localhost:8081/api/users \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

## Error Handling

The service includes comprehensive error handling:
- **400 Bad Request:** Invalid input data
- **401 Unauthorized:** Invalid credentials
- **403 Forbidden:** Insufficient permissions
- **409 Conflict:** User already exists
- **500 Internal Server Error:** Unexpected errors

## JWT Token Structure

The JWT token contains:
- **Subject:** User email
- **Role:** User role (admin/user)
- **UserId:** User ID
- **Expiration:** 24 hours from creation

## Deployment

The service can be deployed as a standalone Spring Boot application or as a Docker container.

### Docker Deployment
```bash
# Build Docker image
docker build -t auth-service .

# Run container
docker run -p 8081:8081 auth-service
```

## Integration with Other Services

This authentication service is designed to work independently and can be integrated with other microservices through:
- REST API calls
- JWT token validation
- User information sharing

## Monitoring and Logging

- **Application Logs:** Spring Boot default logging
- **SQL Logs:** Hibernate SQL queries (DEBUG level)
- **Security Logs:** Authentication and authorization events
