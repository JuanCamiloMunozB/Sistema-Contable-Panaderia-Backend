# Informe funcionalidades Aplanchados 

Este informe describe las funcionalidades implementadas en la API. Se detallan los endpoints disponibles con sus parámetros y respuestas, así como la forma en que fueron implementadas la autenticación, la autorización y la persistencia de datos en la base de datos. El objetivo es ofrecer una visión clara del sistema y de cómo interactúan sus diferentes módulos.

---

## 1. Endpoints

La API está organizada en varios dominios funcionales: **autenticación**, **usuarios**, **roles y privilegios**, **transacciones** y **reportes**.

---

### Autenticación

#### POST /auth/login
- **Body:**
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Response (200):**
  ```json
  {
    "accessToken": "string",
    "refreshToken": "string"
  }
  ```
- **Descripción:** Permite iniciar sesión usando Supabase Auth y devuelve tokens de acceso.

#### POST /auth/refresh
- **Body:**
  ```json
  {
    "refreshToken": "string"
  }
  ```
- **Response (200):**
  ```json
  {
    "accessToken": "string"
  }
  ```
- **Descripción:** Renueva el token de acceso.

#### POST /auth/logout/:userId
- **Params:**
  - `userId` (number) → ID del usuario.
- **Response (200):** `{ "message": "Logged out" }`
- **Descripción:** Cierra sesión del usuario.

---

### Roles y Privilegios

#### GET /auth/roles
- **Response (200):**
  ```json
  [
    {
      "id": 1,
      "name": "Admin",
      "privileges": ["MANAGE_USERS"]
    }
  ]
  ```
- **Descripción:** Lista los roles registrados.

#### GET /auth/roles/:id
- **Params:**  
  - `id` (number)
- **Response (200):**
  ```json
  {
    "id": 1,
    "name": "Admin",
    "privileges": ["MANAGE_USERS"]
  }
  ```

#### GET /auth/privileges
- **Response (200):**
  ```json
  [
    { "id": 1, "name": "MANAGE_USERS" }
  ]
  ```
- **Descripción:** Devuelve todos los privilegios disponibles.

#### POST /auth/users/:userId/roles/:roleId
- **Params:**  
  - `userId` (number)  
  - `roleId` (number)  
- **Response (200):** `{ "message": "Role assigned" }`

#### POST /auth/users/:userId/roles/:roleId/remove
- **Response (200):** `{ "message": "Role removed" }`

#### POST /auth/roles/:roleId/privileges/:privilegeId
- **Response (200):** `{ "message": "Privilege assigned" }`

---

### Usuarios

#### POST /users
- **Body:**
  ```json
  {
    "name": "string",
    "lastName": "string",
    "username": "string",
    "password": "string",
    "roleId": 1
  }
  ```
- **Response (201):**
  ```json
  {
    "id": 1,
    "name": "string",
    "lastName": "string",
    "username": "string",
    "role": { "id": 1, "name": "Admin" }
  }
  ```
- **Descripción:** Crea un usuario en Supabase Auth y en la base de datos.

#### GET /users
- **Query params:**  
  - `page` (number, opcional)  
  - `size` (number, opcional)  
  - `search` (string, opcional)  
- **Response (200):**
  ```json
  {
    "data": [
      { "id": 1, "name": "Alice", "username": "alice" }
    ],
    "total": 25,
    "page": 1,
    "size": 10
  }
  ```

#### GET /users/:id
- **Response (200):**
  ```json
  {
    "id": 1,
    "name": "Alice",
    "lastName": "Smith",
    "username": "alice",
    "roles": ["Admin"],
    "privileges": ["MANAGE_USERS"]
  }
  ```

#### PUT /users/:id
- **Body:**
  ```json
  {
    "name": "string",
    "lastName": "string",
    "roleId": 2
  }
  ```
- **Response (200):** `{ "message": "User updated" }`

#### DELETE /users/:id
- **Response (200):** `{ "message": "User deleted" }`

#### POST /users/import
- **Body:** archivo Excel.  
- **Response (200):**
  ```json
  {
    "created": 5,
    "skipped": 2,
    "errors": []
  }
  ```

#### POST /users/:id/change-password
- **Body:**
  ```json
  {
    "newPassword": "string",
    "confirmPassword": "string"
  }
  ```
- **Response (200):** `{ "message": "Password updated" }`

#### POST /users/:id/reset-password
- **Response (200):** `{ "message": "Reset link sent" }`

---

### Transacciones

#### Ingresos
- **POST /income**: crea un ingreso.  
  **Body ejemplo:**
  ```json
  {
    "amount": 1000,
    "conceptId": 1,
    "date": "2025-09-30"
  }
  ```
- **GET /income/:id**: devuelve un ingreso específico.  
- **PUT /income/:id**: actualiza un ingreso.  
- **DELETE /income/:id**: elimina un ingreso.  
- **POST /income/import**: importa ingresos desde Excel.  

#### Gastos
- **POST /expenses**: crea un gasto.  
- **GET /expenses/totals?date=YYYY-MM-DD**  
  **Response (200):**
  ```json
  {
    "date": "2025-09-30",
    "total": 2500
  }
  ```
- **PUT /expenses/:id** y **DELETE /expenses/:id**: modifican o eliminan un gasto.  
- **POST /expenses/import**: importa gastos desde Excel.  

---

### Reportes

#### GET /reports/daily?date=YYYY-MM-DD
- **Response (200):**
  ```json
  {
    "date": "2025-09-30",
    "incomes": [...],
    "expenses": [...],
    "balance": 1500
  }
  ```

#### GET /reports/monthly?year=&month=
- **Response (200):**
  ```json
  {
    "year": 2025,
    "month": 9,
    "totalIncome": 50000,
    "totalExpense": 32000,
    "balance": 18000
  }
  ```

---

## 2. Autenticación

La autenticación se implementa sobre **Supabase Auth**, que maneja credenciales y tokens JWT.  
- Inicio de sesión con `signInWithPassword`.  
- Emisión de `accessToken` y `refreshToken`.  
- Renovación de sesión mediante `/auth/refresh`.  
- Logout con `/auth/logout`.  

Esto asegura que la API delega la seguridad de credenciales a un servicio especializado.

---

## 3. Autorización

La autorización está basada en **roles y privilegios** definidos en la base de datos.  
- Decoradores (`@RequirePrivileges`) protegen endpoints sensibles.  
- Guards (`SupabaseAuthGuard` y `PrivilegesGuard`) validan el token y verifican que el usuario tenga los privilegios requeridos.  
- Permite separar claramente qué acciones puede ejecutar cada rol.

---

## 4. Persistencia en Base de Datos

La persistencia se logra combinando **Supabase Database** y **Supabase Auth**:  
1. **Base de datos relacional (Postgres en Supabase)**: almacena entidades de negocio (`User`, `Role`, `Privilege`, `Income`, `Expense`, `DailySummary`) usando **TypeORM**.  
2. **Supabase Auth**: maneja la autenticación y credenciales de los usuarios.  

Cada vez que se crea un usuario o transacción:  
- Se registra en la base local (relacional).  
- Si aplica, también en Supabase Auth (para credenciales).  

Esto asegura integridad y consistencia entre autenticación y persistencia.

---

## 5. Documentación

La API incluye documentación automática con **Swagger/OpenAPI**, accesible en el endpoint `/docs`.  
Allí se puede probar cada endpoint, ver ejemplos de parámetros y revisar las estructuras de respuesta.

---
