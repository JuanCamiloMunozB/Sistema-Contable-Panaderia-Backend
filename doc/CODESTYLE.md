# CODESTYLE  + Gitflow

## Commit Standard

### Formato del Mensaje de Commit

Para el proyecto un buen mensaje de commit debe seguir el siguiente formato:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Tipos de Commit

* **feat**: Una nueva característica.
* **fix**: Una corrección de errores.
* **docs**: Cambios en la documentación.
* **style**: Cambios que no afectan el significado del código (espacios en blanco, formato, etc.).
* **refactor**: Cambios en el código que no corrigen errores ni añaden características.
* **test**: Añadir o corregir tests.
* **chore**: Cambios en el proceso de construcción o herramientas auxiliares y librerías.
* **build**: Cambios en la configuración de compilación, empaquetado o dependencias.

### Ejemplo de Mensaje de Commit

```
feat(auth): add JWT authentication middleware

Implementa un middleware para manejar autenticación usando JSON Web Tokens.
Incluye validación de expiración y roles de usuario.

Closes #45
```


## Gitflow Workflow

1. **Ramas principales**

   * `main`: Contiene el código en producción.
   * `develop`: Contiene el código en desarrollo, siempre estable.

2. **Ramas de soporte**

   * **Feature branches** (`feature/<nombre>`):
     Se crean desde `develop` para nuevas funcionalidades.
     Ejemplo: `feature/login-form`
   * **Release branches** (`release/<versión>`):
     Se crean desde `develop` para preparar una nueva versión.
     Ejemplo: `release/1.2.0`
   * **Hotfix branches** (`hotfix/<nombre>`):
     Se crean desde `main` para corregir errores críticos en producción.
     Ejemplo: `hotfix/urgent-bug`

3. **Reglas básicas**

   * Siempre mergear **features** a `develop`.
   * Las **releases** se mergean a `main` y `develop`.
   * Los **hotfixes** se mergean a `main` y `develop`.


## Coding Style

### Nombres de Variables y Funciones

* Usar **camelCase** para variables y funciones.
* Usar **PascalCase** para clases e interfaces.
* Constantes globales en **UPPER\_CASE**.
* Nombres descriptivos y significativos.

### Formato del Código

* Indentación de **2 espacios**.
* Líneas de máximo **100 caracteres**.
* Usar **punto y coma obligatorio (;)**.
* Usar **comillas simples ('')** para strings.
* Imports siempre ordenados:

  1. Librerías externas.
  2. Módulos internos.
  3. Estilos / assets.

### Tipado

* **Siempre tipar explícitamente** parámetros y retornos de funciones.
* Evitar el uso de `any` salvo en casos muy justificados.
* Usar `interface` para contratos de datos y `type` para uniones o alias simples.
* Usar `enum` para valores constantes relacionados.

### Ejemplo de Código

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

function getUserById(id: number): User | null {
  const users: User[] = [
    { id: 1, name: 'Alice', email: 'alice@email.com' },
    { id: 2, name: 'Bob', email: 'bob@email.com' },
  ];

  return users.find((user) => user.id === id) || null;
}

class UserService {
  private users: User[] = [];

  addUser(user: User): void {
    this.users.push(user);
  }

  listUsers(): User[] {
    return this.users;
  }
}
```

