# 🏗️ Sistema de Ventas - API REST con Arquitectura MVC

## 📋 Descripción

API REST para un sistema de ventas desarrollado con Node.js, Express y MySQL, implementando el patrón de arquitectura **MVC (Modelo-Vista-Controlador)** adaptado para APIs.

---

## 📁 Estructura del Proyecto

```
backend-sistema-ventas/
├── index.js                    # Punto de entrada de la aplicación
├── package.json                # Dependencias y scripts
│
├── db/                         # Capa de Datos
│   └── connection.js           # Configuración de conexión MySQL
│
├── models/                     # MODELO (M)
│   ├── Usuario.model.js        # Operaciones BD de Usuarios
│   ├── Cliente.model.js        # Operaciones BD de Clientes
│   ├── Producto.model.js       # Operaciones BD de Productos
│   └── Venta.model.js          # Operaciones BD de Ventas
│
├── controllers/                # CONTROLADOR (C)
│   ├── usuarios.controller.js  # Lógica de negocio Usuarios
│   ├── clientes.controller.js  # Lógica de negocio Clientes
│   ├── productos.controller.js # Lógica de negocio Productos
│   └── ventas.controller.js    # Lógica de negocio Ventas
│
└── routes/                     # VISTA/API (V)
    ├── usuarios.routes.js      # Endpoints de Usuarios
    ├── clientes.routes.js      # Endpoints de Clientes
    ├── productos.routes.js     # Endpoints de Productos
    └── ventas.routes.js        # Endpoints de Ventas
```

---

## 🎯 Arquitectura MVC

### **Modelo (Model)**
- Define la estructura de datos
- Interactúa directamente con MySQL
- Ejecuta queries SQL
- No contiene lógica de negocio

### **Controlador (Controller)**
- Contiene toda la lógica de negocio
- Valida datos de entrada
- Maneja errores y excepciones
- Llama a los modelos para operaciones BD
- Procesa y formatea respuestas

### **Vista/API (Route)**
- Define los endpoints REST
- Mapea rutas HTTP a controladores
- No contiene lógica de negocio
- Retorna respuestas JSON

---

## 🔄 Flujo de Datos

```
Cliente HTTP Request
       ↓
   [ROUTES] - Define endpoint
       ↓
[CONTROLLER] - Valida y procesa
       ↓
   [MODEL] - Ejecuta query SQL
       ↓
[MySQL Database]
       ↓
   [MODEL] - Retorna resultados
       ↓
[CONTROLLER] - Formatea respuesta
       ↓
   [ROUTES] - Envía JSON
       ↓
Cliente HTTP Response
```

---

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js (v14 o superior)
- MySQL (v5.7 o superior)
- npm o yarn

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd backend-sistema-ventas

# Instalar dependencias
npm install

# Configurar base de datos
# Editar db/connection.js con tus credenciales MySQL
```

### Configuración de Base de Datos

```javascript
// db/connection.js
{
  host: 'localhost',
  user: 'root',
  password: 'tu_password',
  database: 'db_ventas'
}
```

### Ejecutar el Servidor

```bash
# Modo desarrollo (con nodemon)
npm run dev

# Modo producción
npm start
```

Servidor corriendo en: **http://localhost:3001**

---

## 📊 Base de Datos

### Tabla: usuarios
```sql
CREATE TABLE usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);
```

### Tabla: clientes
```sql
CREATE TABLE clientes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  documento_identidad VARCHAR(20) NOT NULL UNIQUE,
  direccion VARCHAR(150),
  telefono VARCHAR(20)
);
```

### Tabla: productos
```sql
CREATE TABLE productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);
```

### Tabla: ventas
```sql
CREATE TABLE ventas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  cliente_id INT NOT NULL,
  usuario_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
```

### Tabla: detalle_ventas
```sql
CREATE TABLE detalle_ventas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  venta_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (venta_id) REFERENCES ventas(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

---

## 🔌 API Endpoints

### Formato de Respuestas

**Respuesta Exitosa:**
```json
{
  "success": true,
  "mensaje": "Operación exitosa",
  "data": { /* datos */ }
}
```

**Respuesta con Error:**
```json
{
  "success": false,
  "mensaje": "Descripción del error"
}
```

### Códigos de Estado HTTP
- `200 OK` - Operación exitosa
- `201 Created` - Recurso creado
- `400 Bad Request` - Datos inválidos
- `404 Not Found` - Recurso no encontrado
- `409 Conflict` - Duplicados o restricciones
- `500 Internal Server Error` - Error del servidor

---

## 👤 USUARIOS - `/api/usuarios`

### GET `/api/usuarios`
Obtener todos los usuarios

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Juan Perez",
      "email": "juan@ejemplo.com"
    }
  ],
  "total": 1
}
```

### GET `/api/usuarios/:id`
Obtener usuario por ID

**Response:** Usuario encontrado o 404

### POST `/api/usuarios`
Crear nuevo usuario

**Body:**
```json
{
  "nombre": "Juan Perez",
  "email": "juan@ejemplo.com",
  "password": "password123"
}
```

**Validaciones:**
- Nombre, email y password requeridos
- Email formato válido
- Password mínimo 6 caracteres
- Email único (no duplicados)

### PUT `/api/usuarios/:id`
Actualizar usuario existente

**Body:** Mismo formato que POST

**Nota:** Verifica que el usuario exista antes de actualizar

### DELETE `/api/usuarios/:id`
Eliminar usuario

**Nota:** No permite eliminar si tiene ventas asociadas

---

## 👥 CLIENTES - `/api/clientes`

### GET `/api/clientes`
Obtener todos los clientes

### GET `/api/clientes/:id`
Obtener cliente por ID

### POST `/api/clientes`
Crear nuevo cliente

**Body:**
```json
{
  "nombre": "Carlos Ramirez",
  "documento_identidad": "12345678",
  "direccion": "Av. Principal 123",
  "telefono": "555-1234"
}
```

**Validaciones:**
- Nombre y documento_identidad requeridos
- Documento mínimo 5 caracteres
- Documento único (no duplicados)

### PUT `/api/clientes/:id`
Actualizar cliente existente

### DELETE `/api/clientes/:id`
Eliminar cliente

---

## 📦 PRODUCTOS - `/api/productos`

### GET `/api/productos`
Obtener todos los productos

### GET `/api/productos/:id`
Obtener producto por ID

### POST `/api/productos`
Crear nuevo producto

**Body:**
```json
{
  "nombre": "Laptop HP",
  "precio": 599.99,
  "stock": 10
}
```

**Validaciones:**
- Nombre, precio y stock requeridos
- Precio y stock deben ser números
- Valores positivos (no negativos)

### PUT `/api/productos/:id`
Actualizar producto existente

### DELETE `/api/productos/:id`
Eliminar producto

---

## 🛒 VENTAS - `/api/ventas`

### GET `/api/ventas`
Obtener todas las ventas con información relacionada

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "cliente_id": 1,
      "usuario_id": 1,
      "total": "1499.97",
      "fecha": "2024-01-15T10:30:00.000Z",
      "cliente_nombre": "Carlos Ramirez",
      "usuario_nombre": "Juan Perez"
    }
  ]
}
```

### GET `/api/ventas/:id`
Obtener venta por ID con detalles completos

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "cliente_id": 1,
    "usuario_id": 1,
    "total": "1499.97",
    "fecha": "2024-01-15T10:30:00.000Z",
    "cliente_nombre": "Carlos Ramirez",
    "usuario_nombre": "Juan Perez",
    "detalles": [
      {
        "id": 1,
        "producto_id": 1,
        "cantidad": 2,
        "precio_unitario": "599.99",
        "subtotal": "1199.98",
        "producto_nombre": "Laptop HP"
      }
    ]
  }
}
```

### POST `/api/ventas`
Crear nueva venta con detalles

**Body:**
```json
{
  "cliente_id": 1,
  "usuario_id": 1,
  "detalles": [
    {
      "producto_id": 1,
      "cantidad": 2,
      "precio_unitario": 599.99
    },
    {
      "producto_id": 2,
      "cantidad": 5,
      "precio_unitario": 29.99
    }
  ]
}
```

**Validaciones:**
- Cliente_id, usuario_id y detalles requeridos
- Detalles debe ser un array no vacío
- Valida stock disponible antes de vender
- Verifica que cliente y usuario existan

**Funcionalidad:**
- Calcula automáticamente subtotales y total
- Actualiza stock de productos automáticamente
- Crea venta y detalles en transacción

### DELETE `/api/ventas/:id`
Eliminar venta

**Funcionalidad:**
- Restaura automáticamente el stock de productos
- Elimina detalles y venta

---

## ✨ Características Implementadas

### Validaciones Completas
- ✅ Validación de campos requeridos
- ✅ Validación de tipos de datos
- ✅ Validación de formato (email)
- ✅ Validación de longitudes mínimas
- ✅ Validación de valores numéricos
- ✅ Validación de IDs numéricos

### Verificación de Existencia
- ✅ UPDATE verifica que el registro exista (404 si no)
- ✅ DELETE verifica que el registro exista (404 si no)
- ✅ GET por ID retorna 404 si no encuentra

### Manejo de Errores
- ✅ Respuestas estructuradas y consistentes
- ✅ Códigos HTTP apropiados
- ✅ Detección de duplicados (email, documento)
- ✅ Detección de restricciones de clave foránea
- ✅ Mensajes de error descriptivos

### Seguridad
- ✅ Passwords nunca se retornan en respuestas
- ✅ Validación de unicidad (email, documento)
- ✅ Uso de prepared statements (prevención SQL injection)
- ✅ Validación de IDs antes de queries

### Lógica de Negocio (Ventas)
- ✅ Cálculo automático de subtotales y totales
- ✅ Actualización automática de stock al crear venta
- ✅ Restauración automática de stock al eliminar venta
- ✅ Validación de stock disponible antes de vender
- ✅ Manejo de transacciones múltiples

---

## 🧪 Pruebas con Postman

### Ejemplos Rápidos

**Crear Usuario:**
```
POST http://localhost:3001/api/usuarios
Content-Type: application/json

{
  "nombre": "Ana García",
  "email": "ana@ejemplo.com",
  "password": "password123"
}
```

**Crear Cliente:**
```
POST http://localhost:3001/api/clientes
Content-Type: application/json

{
  "nombre": "Roberto Sánchez",
  "documento_identidad": "55667788",
  "direccion": "Av. Libertad 100",
  "telefono": "555-1111"
}
```

**Crear Producto:**
```
POST http://localhost:3001/api/productos
Content-Type: application/json

{
  "nombre": "Teclado Mecánico",
  "precio": 89.99,
  "stock": 50
}
```

**Crear Venta:**
```
POST http://localhost:3001/api/ventas
Content-Type: application/json

{
  "cliente_id": 1,
  "usuario_id": 1,
  "detalles": [
    {
      "producto_id": 1,
      "cantidad": 2,
      "precio_unitario": 599.99
    }
  ]
}
```

### Plan de Pruebas Sugerido

1. **Crear datos base:** Usuarios, clientes y productos
2. **Listar recursos:** Verificar GET endpoints
3. **Crear venta:** Verificar cálculos y actualización de stock
4. **Verificar stock:** Confirmar que disminuyó
5. **Eliminar venta:** Verificar restauración de stock
6. **Probar validaciones:** Datos inválidos, duplicados, 404
7. **Actualizar registros:** PUT con datos válidos
8. **Eliminar registros:** DELETE con verificaciones

---

## 📦 Dependencias

```json
{
  "dependencies": {
    "express": "^4.22.1",
    "cors": "^2.8.5",
    "mysql2": "^3.15.3"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

---

## 🔐 Mejoras Recomendadas (TODO)

### Prioridad Alta
- [ ] Implementar bcrypt para encriptación de contraseñas
- [ ] Implementar autenticación JWT
- [ ] Agregar middleware de autenticación

### Prioridad Media
- [ ] Paginación en listados
- [ ] Búsqueda y filtros
- [ ] Logging con winston
- [ ] Rate limiting

### Prioridad Baja
- [ ] Documentación con Swagger
- [ ] Pruebas unitarias (Jest)
- [ ] Pruebas de integración (Supertest)
- [ ] Soft delete en lugar de eliminación física
- [ ] Auditoría de cambios

---

## 👨‍💻 Buenas Prácticas Implementadas

✅ Separación de responsabilidades (MVC)  
✅ Código DRY (Don't Repeat Yourself)  
✅ Validación exhaustiva de entrada  
✅ Manejo consistente de errores  
✅ Respuestas JSON estructuradas  
✅ Códigos HTTP semánticos  
✅ Nomenclatura clara y descriptiva  
✅ Comentarios en código complejo  
✅ Verificación antes de operaciones críticas  
✅ Manejo de restricciones de BD  

---

## 📄 Licencia

ISC

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📞 Soporte

Para reportar bugs o solicitar features, por favor abre un issue en el repositorio.

---

**Desarrollado con ❤️ usando Node.js, Express y MySQL**
