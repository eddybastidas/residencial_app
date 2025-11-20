# 🔧 Correcciones Necesarias en el Backend

## Resumen de Problemas Identificados

El frontend móvil está intentando usar endpoints que **no existen** o tienen **problemas de permisos** en el backend. Aquí está la explicación detallada:

---

## ❌ Problema 1: Endpoint de Notificaciones Faltante

### **Error Actual:**
```
PUT /api/notifications/{id}/read - 404 Not Found
```

### **¿Qué está pasando?**
El frontend intenta marcar notificaciones como "leídas" cuando el usuario las toca, pero el backend no tiene este endpoint implementado.

### **Solución: Implementar el Endpoint**

**Ruta requerida:** `PUT /api/notifications/:id/read`

**Ejemplo de implementación (Node.js/Express):**

```javascript
// En tu archivo de rutas de notificaciones (ej: routes/notifications.js)

router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // Usuario autenticado desde el token

    // Buscar la notificación
    const notification = await Notification.findById(id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notificación no encontrada'
      });
    }

    // Marcar como leída
    // Opción 1: Si tienes un campo 'readBy' (array de IDs de usuarios)
    if (!notification.readBy.includes(userId)) {
      notification.readBy.push(userId);
      await notification.save();
    }

    // Opción 2: Si tienes un campo booleano 'read' (solo para notificaciones individuales)
    // notification.read = true;
    // await notification.save();

    // Opción 3: Si usas una tabla separada de "notificaciones leídas"
    // await NotificationRead.create({ notificationId: id, userId });

    res.json({
      success: true,
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

**Modelo de datos sugerido:**

```javascript
// Si usas MongoDB/Mongoose
const notificationSchema = {
  title: String,
  body: String,
  targetRole: String, // 'all', 'admin', 'owner', 'tenant', 'airbnb_guest'
  createdAt: Date,
  readBy: [String], // Array de user IDs que han leído la notificación
  // O si prefieres:
  // read: Boolean, // Para notificaciones individuales
};
```

---

## ❌ Problema 2: Permisos Insuficientes en Pagos

### **Error Actual:**
```
GET /api/payments - 403 Forbidden (Insufficient permissions)
```

### **¿Qué está pasando?**
El endpoint `/api/payments` existe, pero está **restringido solo para administradores**. Los usuarios normales (tenants, owners) no pueden acceder a sus propios pagos.

### **Solución: Crear Endpoint Específico para Usuarios**

Tienes dos opciones:

#### **Opción A: Modificar el endpoint existente (Recomendado)**

**Ruta:** `GET /api/payments`

**Lógica:**
- Si el usuario es **admin**: devolver todos los pagos
- Si el usuario es **owner/tenant**: devolver solo sus pagos

```javascript
// En tu archivo de rutas de pagos (ej: routes/payments.js)

router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = req.user; // { id, role, ... }

    let payments;

    // Admin ve todos los pagos
    if (user.role === 'ADMIN' || user.role === 'administrador') {
      payments = await Payment.find().populate('userId', 'name email');
    } 
    // Usuarios normales ven solo sus pagos
    else {
      payments = await Payment.find({ userId: user.id })
        .populate('userId', 'name email');
    }

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

#### **Opción B: Crear endpoint específico**

**Ruta:** `GET /api/payments/my-payments`

```javascript
router.get('/my-payments', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const payments = await Payment.find({ userId })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

**Luego actualizar el frontend** para usar `/api/payments/my-payments` en lugar de `/api/payments`.

---

## 📋 Checklist de Implementación

### ✅ Notificaciones
- [ ] Implementar `PUT /api/notifications/:id/read`
- [ ] Agregar campo `readBy` o `read` al modelo de Notification
- [ ] Verificar que el endpoint retorne la notificación actualizada
- [ ] Probar con diferentes roles de usuario

### ✅ Pagos
- [ ] Modificar `GET /api/payments` para filtrar por rol
  - [ ] Admin: ver todos
  - [ ] Owner/Tenant: ver solo los suyos
- [ ] O crear `GET /api/payments/my-payments` específico
- [ ] Verificar permisos en el middleware de autenticación
- [ ] Probar con diferentes roles de usuario

### ✅ Usuarios
- [ ] Implementar `PUT /api/users/:id/role` O incluir `role` en `PUT /api/users/:id`
- [ ] Validar que solo admins puedan cambiar roles
- [ ] Validar roles permitidos (admin, owner, tenant, airbnb_guest)
- [ ] Probar cambio de rol con diferentes usuarios

### ✅ Apartamentos
- [ ] Mejorar validación en `POST /api/apartments`
  - [ ] Validar que `number`, `tower`, `floor` no estén vacíos
  - [ ] Validar que `floor` sea un número entero > 0
  - [ ] Convertir `floor` a entero antes de guardar
  - [ ] Mensajes de error claros
- [ ] Probar creación con datos válidos e inválidos

---

## ❌ Problema 3: Endpoint de Cambio de Rol Faltante

### **Error Actual:**
```
PUT /api/users/{id}/role - 404 Not Found
```

### **¿Qué está pasando?**
El frontend intenta cambiar el rol de un usuario directamente, pero el backend no tiene este endpoint específico.

### **Solución: Implementar el Endpoint**

**Ruta requerida:** `PUT /api/users/:id/role`

**Ejemplo de implementación:**

```javascript
router.put('/:id/role', authenticateToken, checkRole('ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Validar rol
    const validRoles = ['admin', 'owner', 'tenant', 'airbnb_guest'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Rol inválido'
      });
    }

    // Actualizar rol del usuario
    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

**Nota:** Alternativamente, puedes actualizar el rol en el endpoint `PUT /api/users/:id` existente, incluyendo el campo `role` en el body.

---

## ❌ Problema 4: Validación de Apartamentos - Campo `floor` Requerido

### **Error Actual:**
```
Error al crear apartamento: "Argument `floor` is missing"
```

### **¿Qué está pasando?**
El backend (Prisma) requiere que el campo `floor` sea un número entero, pero cuando se envía como string vacío o no se valida correctamente, falla.

### **Solución: Mejorar Validación en el Backend**

**En el endpoint `POST /api/apartments`:**

```javascript
router.post('/', authenticateToken, checkRole('ADMIN'), async (req, res) => {
  try {
    const { number, tower, floor, status, type } = req.body;

    // Validar campos obligatorios
    if (!number || !tower || !floor) {
      return res.status(400).json({
        success: false,
        error: 'Los campos número, torre y piso son obligatorios'
      });
    }

    // Validar que floor sea un número
    const floorInt = parseInt(floor, 10);
    if (isNaN(floorInt) || floorInt < 1) {
      return res.status(400).json({
        success: false,
        error: 'El piso debe ser un número mayor a 0'
      });
    }

    // Verificar que no exista el mismo apartamento
    const exists = await prisma.apartment.findFirst({
      where: {
        number: number.trim(),
        tower: tower.trim(),
        floor: floorInt // Usar el número entero
      }
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        error: 'Ya existe un apartamento con ese número, torre y piso'
      });
    }

    // Crear apartamento
    const apartment = await prisma.apartment.create({
      data: {
        number: number.trim(),
        tower: tower.trim(),
        floor: floorInt,
        status: status || 'owner_occupied',
        type: type || null
      }
    });

    res.json({
      success: true,
      data: apartment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
```

---

## 🔍 Endpoints que el Frontend Espera

### **Notificaciones:**
- ✅ `GET /api/notifications` - Obtener notificaciones (existe)
- ✅ `POST /api/notifications` - Crear notificación (existe)
- ❌ `PUT /api/notifications/:id/read` - **FALTA IMPLEMENTAR**
- ❓ `POST /api/notifications/send` - Enviar a usuarios (verificar si existe)

### **Pagos:**
- ⚠️ `GET /api/payments` - Obtener pagos (existe pero con permisos restrictivos - 403)
- ✅ `POST /api/payments` - Crear pago (existe)
- ✅ `PUT /api/payments/:id/pay` - Marcar como pagado (existe)
- ❓ `GET /api/payments/user/:userId` - Obtener por usuario (verificar si existe)

### **Usuarios:**
- ✅ `GET /api/users` - Obtener usuarios (existe)
- ✅ `POST /api/users` - Crear usuario (existe)
- ✅ `PUT /api/users/:id` - Actualizar usuario (existe)
- ❌ `PUT /api/users/:id/role` - **FALTA IMPLEMENTAR** (cambio de rol específico)
- ✅ `DELETE /api/users/:id` - Eliminar usuario (existe)

### **Apartamentos:**
- ✅ `GET /api/apartments` - Obtener apartamentos (existe)
- ⚠️ `POST /api/apartments` - Crear apartamento (existe pero falla con campos vacíos)
- ✅ `PUT /api/apartments/:id` - Actualizar apartamento (existe)
- ✅ `DELETE /api/apartments/:id` - Eliminar apartamento (existe)

### **Reportes:**
- ✅ `GET /api/damage-reports/my-reports` - Obtener mis reportes (existe)
- ✅ `POST /api/damage-reports` - Crear reporte (existe)
- ✅ `GET /api/damage-reports` - Obtener todos (admin) (existe)
- ✅ `PUT /api/damage-reports/:id` - Actualizar reporte (existe)
- ✅ `PUT /api/damage-reports/:id/resolve` - Resolver reporte (existe)

---

## 💡 Recomendaciones Adicionales

### 1. **Estructura de Respuesta Consistente**
Asegúrate de que todos los endpoints retornen el mismo formato:

```javascript
// Éxito
{
  success: true,
  data: [...]
}

// Error
{
  success: false,
  error: "Mensaje de error",
  statusCode: 404
}
```

### 2. **Manejo de Permisos**
Crea un middleware para verificar permisos por rol:

```javascript
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Permisos insuficientes'
      });
    }
    next();
  };
};

// Uso:
router.get('/admin-only', authenticateToken, checkRole('ADMIN'), handler);
```

### 3. **Validación de Datos**
Usa un validador como `express-validator` o `joi`:

```javascript
const { body, validationResult } = require('express-validator');

router.post('/notifications', [
  body('title').notEmpty().withMessage('El título es requerido'),
  body('body').notEmpty().withMessage('El cuerpo es requerido'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  // ...
});
```

---

## 🧪 Cómo Probar

### **Notificaciones:**
```bash
# Marcar como leída
curl -X PUT http://localhost:3000/api/notifications/123/read \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Pagos:**
```bash
# Como admin (debe ver todos)
curl http://localhost:3000/api/payments \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Como tenant (debe ver solo los suyos)
curl http://localhost:3000/api/payments \
  -H "Authorization: Bearer TENANT_TOKEN"
```

---

## 📝 Notas Finales

- El frontend ya está preparado para manejar estos errores de forma elegante
- Una vez implementes estos endpoints, la funcionalidad funcionará completamente
- Si necesitas ayuda con la implementación específica de tu framework (Express, NestJS, etc.), puedo ayudarte con más detalles

