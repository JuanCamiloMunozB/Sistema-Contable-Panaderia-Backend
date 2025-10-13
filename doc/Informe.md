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
    "token": "string"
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
- **Response (200)**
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
  [{ "id": 1, "name": "MANAGE_USERS" }]
  ```
- **Descripción:** Devuelve todos los privilegios disponibles.

#### GET /auth/privileges/:id

- **Params:**
  - `id` (number)
- **Response (200):**
  ```json
  {
    "id": 1,
    "name": "MANAGE_USERS"
  }
  ```
- **Descripción:** Devuelve un privilegio específico.

#### POST /auth/users/:userId/roles/:roleId

- **Params:**
  - `userId` (number)
  - `roleId` (number)
- **Response (200):** If user and role exists
- **Response (404):** If user or role does not exist

- **Descripción:** Asigna un rol a un usuario.

#### POST /auth/users/:userId/roles/:roleId/remove

- **Params:**
  - `userId` (number)
  - `roleId` (number)
- **Response (200):** If user exists
- **Response (404):** If user does not exist

- **Descripción:** Remueve un rol de un usuario.

#### POST /auth/roles/:roleId/privileges/:privilegeId

- **Params:**
  - `roleId` (number)
  - `privilegeId` (number)
- **Response (200):** If role and privilege exists
- **Response (404):** If role or privilege does not exist

- **Descripción:** Asigna un privilegio a un rol.

#### POST /auth/roles/:roleId/privileges/:privilegeId/remove

- **Params:**
  - `roleId` (number)
  - `privilegeId` (number)
- **Response (200):** If role exists
- **Response (404):** If role does not exist

- **Descripción:** Remueve un privilegio de un rol.

#### GET /auth/users/:userId/privileges/:privilegeName/check

- **Params:**
  - `userId` (number)
  - `privilegeName` (string)
- **Response (200):** true if user has privilege, false otherwise

- **Descripción:** Verifica si un usuario tiene un privilegio específico.

---

### Usuarios

#### POST /user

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
    "authUserId": "uuid-from-supabase",
    "role": {
      "id": 1,
      "name": "Admin",
      "privileges": [...]
    }
  }
  ```
- **Descripción:** Crea un usuario en Supabase Auth y en la base de datos.

#### GET /user

- **Query params:**
  - `page` (number, opcional)
  - `size` (number, opcional)
  - `search` (string, opcional) - Busca por username
  - `name` (string, opcional) - Filtra por nombre
  - `lastName` (string, opcional) - Filtra por apellido
  - `roleId` (number, opcional) - Filtra por rol
- **Response (200):**
  ```json
  {
    "data": [
      {
        "id": 1,
        "name": "Alice",
        "lastName": "Smith",
        "username": "alice@example.com",
        "authUserId": "uuid-from-supabase",
        "role": { "id": 1, "name": "Admin" }
      }
    ],
    "total": 25,
    "page": 1,
    "size": 10
  }
  ```

#### GET /user/:id

- **Params:**
  - `id` (number) → ID del usuario
- **Response (200):**
  ```json
  {
    "id": 1,
    "name": "Alice",
    "lastName": "Smith",
    "username": "alice@example.com",
    "authUserId": "uuid-from-supabase",
    "role": {
      "id": 1,
      "name": "Admin",
      "privileges": [{ "id": 1, "name": "MANAGE_USERS" }]
    }
  }
  ```

#### PUT /user/:id

- **Params:**
  - `id` (number) → ID del usuario
- **Body:**
  ```json
  {
    "name": "string",
    "lastName": "string",
    "username": "string",
    "roleId": 2
  }
  ```
- **Response (200):** Usuario actualizado con la nueva información
- **Descripción:** Actualiza tanto el perfil local como los datos en Supabase Auth si es necesario.

#### DELETE /user/:id

- **Params:**
  - `id` (number) → ID del usuario
- **Response (200):** Sin contenido
- **Descripción:** Elimina el usuario tanto de Supabase Auth como de la base de datos local.

#### POST /user/import

- **Body:** Archivo Excel (multipart/form-data)
- **Content-Type:** `multipart/form-data`
- **Form field:** `file` (archivo Excel)
- **Columnas esperadas en Excel:**
  - `name` (requerido)
  - `lastName` (requerido)
  - `username` (requerido) - email del usuario
  - `role` (opcional) - nombre del rol
  - `roleId` (opcional) - ID del rol
  - `password` (opcional) - si no se proporciona, se genera automáticamente
- **Response (200):**
  ```json
  {
    "created": 5,
    "skipped": 2,
    "errors": [
      {
        "row": 7,
        "reason": "Missing required fields: name, lastName, username"
      }
    ],
    "entities": [...]
  }
  ```
- **Descripción:** Importa usuarios desde un archivo Excel, creándolos en Supabase Auth y en la base de datos.

#### POST /user/:id/change-password

- **Params:**
  - `id` (number) → ID del usuario
- **Body:**
  ```json
  {
    "currentPassword": "string",
    "newPassword": "string",
    "confirmPassword": "string"
  }
  ```
- **Response (200):** Sin contenido
- **Descripción:** Cambia la contraseña verificando primero la contraseña actual en Supabase.

#### POST /user/:id/reset-password

- **Params:**
  - `id` (number) → ID del usuario
- **Response (200):** Sin contenido
- **Descripción:** Genera un enlace de recuperación de contraseña mediante Supabase Auth.

---

### Transacciones

#### Ingresos

#### POST /income

- **Body:**
  ```json
  {
    "value": 125000.5,
    "additionalDetail": "Venta servicio",
    "date": "2024-09-15T00:00:00Z",
    "person": {
      "documentNumber": "12345678",
      "name": "Juan Pérez",
      "additionalDetail": "Cliente frecuente"
    },
    "paymentMethodCode": 1,
    "paymentTypeCode": 2,
    "incomeConceptCode": 3
  }
  ```
- **Response (201):** Ingreso creado con detalles completos
- **Descripción:** Crea un nuevo ingreso asociado al usuario autenticado.

#### GET /income

- **Query params:**
  - `page` (number, opcional) - Número de página
  - `size` (number, opcional) - Tamaño de página
  - `search` (string, opcional) - Busca por detalle adicional o número de documento
  - `dateFrom` (date, opcional) - Fecha de inicio del rango
  - `dateTo` (date, opcional) - Fecha de fin del rango
  - `userId` (number, opcional) - ID del usuario que creó el ingreso
  - `incomeConceptCode` (number, opcional) - Código del concepto de ingreso
  - `paymentMethodCode` (number, opcional) - Código del método de pago
  - `paymentTypeCode` (number, opcional) - Código del tipo de pago
  - `personDocumentNumber` (string, opcional) - Número de documento de la persona
- **Response (200):** Lista paginada de ingresos con filtros aplicados
- **Descripción:** Lista ingresos con filtros y paginación.

#### GET /income/totals

- **Query params:**
  - `date` (string, requerido) - Fecha en formato YYYY-MM-DD
- **Response (200):**
  ```json
  {
    "date": "2025-09-30",
    "total": 2500000.75
  }
  ```
- **Descripción:** Obtiene el total de ingresos para una fecha específica.

#### GET /income/:id

- **Params:**
  - `id` (number) → ID del ingreso
- **Response (200):** Detalle completo del ingreso
- **Descripción:** Obtiene un ingreso específico. Los usuarios solo pueden ver sus propios ingresos, a menos que tengan el privilegio VIEW_ALL_TRANSACTIONS.

#### PUT /income/:id

- **Params:**
  - `id` (number) → ID del ingreso
- **Body:** Campos a actualizar (estructura similar a POST)
- **Response (200):** Ingreso actualizado
- **Descripción:** Actualiza un ingreso existente.

#### DELETE /income/:id

- **Params:**
  - `id` (number) → ID del ingreso
- **Response (200):** Sin contenido
- **Descripción:** Elimina un ingreso.

#### POST /income/import

- **Body:** Archivo Excel (multipart/form-data)
- **Content-Type:** `multipart/form-data`
- **Form field:** `file` (archivo Excel)
- **Response (200):** Resultado de la importación con estadísticas
- **Descripción:** Importa ingresos desde un archivo Excel.

#### Gastos

#### POST /expense

- **Body:**
  ```json
  {
    "value": 85000.0,
    "additionalDetail": "Compra materiales",
    "date": "2024-09-15T00:00:00Z",
    "person": {
      "documentNumber": "87654321",
      "name": "María García",
      "additionalDetail": "Proveedor"
    },
    "paymentMethodCode": 1,
    "paymentTypeCode": 2,
    "expenseConceptCode": 4
  }
  ```
- **Response (201):** Gasto creado con detalles completos
- **Descripción:** Crea un nuevo gasto asociado al usuario autenticado.

#### GET /expense

- **Query params:**
  - `page` (number, opcional) - Número de página
  - `size` (number, opcional) - Tamaño de página
  - `search` (string, opcional) - Busca por detalle o detalle adicional
  - `dateFrom` (date, opcional) - Fecha de inicio del rango
  - `dateTo` (date, opcional) - Fecha de fin del rango
  - `userId` (number, opcional) - ID del usuario que creó el gasto
  - `expenseConceptCode` (number, opcional) - Código del concepto de gasto
  - `paymentMethodCode` (number, opcional) - Código del método de pago
  - `paymentTypeCode` (number, opcional) - Código del tipo de pago
  - `personDocumentNumber` (string, opcional) - Número de documento de la persona
- **Response (200):** Lista paginada de gastos con filtros aplicados
- **Descripción:** Lista gastos con filtros y paginación.

#### GET /expense/totals

- **Query params:**
  - `date` (string, requerido) - Fecha en formato YYYY-MM-DD
- **Response (200):**
  ```json
  {
    "date": "2025-09-30",
    "total": 1200000.5
  }
  ```
- **Descripción:** Obtiene el total de gastos para una fecha específica.

#### GET /expense/:id

- **Params:**
  - `id` (number) → ID del gasto
- **Response (200):** Detalle completo del gasto
- **Descripción:** Obtiene un gasto específico. Los usuarios solo pueden ver sus propios gastos, a menos que tengan el privilegio VIEW_ALL_TRANSACTIONS.

#### PUT /expense/:id

- **Params:**
  - `id` (number) → ID del gasto
- **Body:** Campos a actualizar (estructura similar a POST)
- **Response (200):** Gasto actualizado
- **Descripción:** Actualiza un gasto existente.

#### DELETE /expense/:id

- **Params:**
  - `id` (number) → ID del gasto
- **Response (200):** Sin contenido
- **Descripción:** Elimina un gasto.

#### POST /expense/import

- **Body:** Archivo Excel (multipart/form-data)
- **Content-Type:** `multipart/form-data`
- **Form field:** `file` (archivo Excel)
- **Response (200):** Resultado de la importación con estadísticas
- **Descripción:** Importa gastos desde un archivo Excel.

---

### Reportes

#### GET /reports/daily?date=YYYY-MM-DD

- **Query params:**
  - `date` (string, opcional) - Fecha en formato YYYY-MM-DD (por defecto: fecha actual)
- **Response (200):**
  ```json
  {
    "id": 1,
    "date": "2025-09-30T00:00:00.000Z",
    "initialBalance": 0.0,
    "totalCashSales": 150000.0,
    "totalCreditSales": 75000.0,
    "totalIncome": 225000.0,
    "totalExpenses": 85000.0,
    "finalBalance": 140000.0,
    "totalProfit": 140000.0,
    "incomes": [...],
    "expenses": [...]
  }
  ```
- **Descripción:** Obtiene o crea un resumen diario para la fecha especificada. Incluye todos los totales y las transacciones del día.

#### GET /reports/daily/export

- **Query params:**
  - `date` (string, opcional) - Fecha en formato YYYY-MM-DD (por defecto: fecha actual)
  - `includeDetails` (boolean, opcional) - Incluir detalles de transacciones
  - `includeHeaders` (boolean, opcional) - Incluir encabezados en el Excel
  - `sheetName` (string, opcional) - Nombre personalizado de la hoja
  - `formatVersion` (string, opcional) - Versión del formato de exportación
- **Response (200):** Archivo Excel (.xlsx)
- **Content-Type:** `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- **Content-Disposition:** `attachment; filename="daily-report-YYYY-MM-DD.xlsx"`
- **Descripción:** Exporta el resumen diario a un archivo Excel descargable.

#### GET /reports/monthly?year=YYYY&month=MM

- **Query params:**
  - `year` (number, opcional) - Año del reporte (por defecto: año actual)
  - `month` (number, opcional) - Mes del reporte 1-12 (por defecto: mes actual)
- **Response (200):**
  ```json
  {
    "month": 9,
    "year": 2025,
    "totalIncome": 6750000.0,
    "totalExpenses": 2550000.0,
    "totalProfit": 4200000.0,
    "dailyReports": [
      {
        "id": 1,
        "date": "2025-09-01T00:00:00.000Z",
        "initialBalance": 0.0,
        "totalCashSales": 150000.0,
        "totalCreditSales": 75000.0,
        "totalIncome": 225000.0,
        "totalExpenses": 85000.0,
        "finalBalance": 140000.0,
        "totalProfit": 140000.0
      }
    ],
    "averageDailyIncome": 224166.67,
    "averageDailyExpenses": 84666.67,
    "bestDay": {
      "date": "2025-09-15",
      "profit": 180000.0
    },
    "worstDay": {
      "date": "2025-09-03",
      "profit": 95000.0
    }
  }
  ```
- **Descripción:** Genera un reporte mensual completo con estadísticas agregadas, promedios diarios y análisis del mejor/peor día.

#### GET /reports/monthly/export

- **Query params:**
  - `year` (number, opcional) - Año del reporte (por defecto: año actual)
  - `month` (number, opcional) - Mes del reporte 1-12 (por defecto: mes actual)
  - `includeDetails` (boolean, opcional) - Incluir detalles de transacciones diarias
  - `includeHeaders` (boolean, opcional) - Incluir encabezados en el Excel
  - `sheetName` (string, opcional) - Nombre personalizado de la hoja
  - `formatVersion` (string, opcional) - Versión del formato de exportación
- **Response (200):** Archivo Excel (.xlsx)
- **Content-Type:** `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- **Content-Disposition:** `attachment; filename="monthly-report-YYYY-MM.xlsx"`
- **Descripción:** Exporta el reporte mensual a un archivo Excel descargable con todas las estadísticas y análisis.

---

### Catálogos

Los catálogos proporcionan datos maestros para las transacciones, incluyendo conceptos de ingresos/gastos y métodos/tipos de pago.

#### Conceptos

#### GET /concepts/expenses

- **Response (200):**
  ```json
  [
    {
      "code": 1,
      "description": "Compra de materiales"
    },
    {
      "code": 2,
      "description": "Servicios públicos"
    },
    {
      "code": 3,
      "description": "Nómina y prestaciones"
    }
  ]
  ```
- **Descripción:** Lista todos los conceptos de gastos disponibles en el sistema.

#### GET /concepts/expenses/:code

- **Params:**
  - `code` (number) → Código del concepto de gasto
- **Response (200):**
  ```json
  {
    "code": 1,
    "description": "Compra de materiales"
  }
  ```
- **Response (404):** Expense concept not found
- **Descripción:** Obtiene un concepto de gasto específico por su código.

#### GET /concepts/incomes

- **Response (200):**
  ```json
  [
    {
      "code": 1,
      "description": "Venta de productos"
    },
    {
      "code": 2,
      "description": "Servicios prestados"
    },
    {
      "code": 3,
      "description": "Comisiones"
    }
  ]
  ```
- **Descripción:** Lista todos los conceptos de ingresos disponibles en el sistema.

#### GET /concepts/incomes/:code

- **Params:**
  - `code` (number) → Código del concepto de ingreso
- **Response (200):**
  ```json
  {
    "code": 1,
    "description": "Venta de productos"
  }
  ```
- **Response (404):** Income concept not found
- **Descripción:** Obtiene un concepto de ingreso específico por su código.

#### Métodos y Tipos de Pago

#### GET /payments/methods

- **Response (200):**
  ```json
  [
    {
      "code": 1,
      "description": "Efectivo"
    },
    {
      "code": 2,
      "description": "Tarjeta de crédito"
    },
    {
      "code": 3,
      "description": "Transferencia bancaria"
    },
    {
      "code": 4,
      "description": "Cheque"
    }
  ]
  ```
- **Descripción:** Lista todos los métodos de pago disponibles en el sistema.

#### GET /payments/methods/:code

- **Params:**
  - `code` (number) → Código del método de pago
- **Response (200):**
  ```json
  {
    "code": 1,
    "description": "Efectivo"
  }
  ```
- **Response (404):** Payment method not found
- **Descripción:** Obtiene un método de pago específico por su código.

#### GET /payments/types

- **Response (200):**
  ```json
  [
    {
      "code": 1,
      "description": "Contado"
    },
    {
      "code": 2,
      "description": "Crédito"
    },
    {
      "code": 3,
      "description": "Anticipo"
    }
  ]
  ```
- **Descripción:** Lista todos los tipos de pago disponibles en el sistema.

#### GET /payments/types/:code

- **Params:**
  - `code` (number) → Código del tipo de pago
- **Response (200):**
  ```json
  {
    "code": 1,
    "description": "Contado"
  }
  ```
- **Response (404):** Payment type not found
- **Descripción:** Obtiene un tipo de pago específico por su código.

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
