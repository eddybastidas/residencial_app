# 📋 Especificación Backend: Registro de Estadías por Huéspedes Airbnb

## Resumen

Este documento especifica la implementación del endpoint `POST /api/airbnb/stays` que permite a usuarios con rol `AIRBNB_GUEST` registrar sus propias estadías desde la aplicación móvil.

---

## 🎯 Endpoint a Implementar

### **POST /api/airbnb/stays**

**Ruta completa:** `/api/airbnb/stays`

**Método:** `POST`

**Autenticación:** Requerida (Bearer Token)

**Permisos:** Solo usuarios con rol `AIRBNB_GUEST`

---

## 📥 Datos de Entrada (Request Body)

El frontend enviará un objeto JSON con la siguiente estructura:

```json
{
  "apartmentId": "string (ObjectId)",
  "fechaInicio": "string (YYYY-MM-DD)",
  "fechaFin": "string (YYYY-MM-DD)",
  "numeroHuespedes": "number (integer, mínimo 1)",
  "nombreCompleto": "string",
  "documento": "string",
  "telefono": "string (opcional)",
  "notas": "string (opcional)"
}
```

### Ejemplo de Request:

```json
{
  "apartmentId": "507f1f77bcf86cd799439011",
  "fechaInicio": "2024-02-15",
  "fechaFin": "2024-02-20",
  "numeroHuespedes": 2,
  "nombreCompleto": "Juan Pérez García",
  "documento": "1234567890",
  "telefono": "+57 300 123 4567",
  "notas": "Llegaremos alrededor de las 3 PM"
}
```

---

## ✅ Validaciones Requeridas

### 1. **Validación de Rol**
- Verificar que el usuario autenticado tenga rol `AIRBNB_GUEST` o `airbnb_guest`
- Si no tiene el rol correcto, retornar error `403 Forbidden` con mensaje: `"Solo usuarios con rol AIRBNB_GUEST pueden registrar estadías"`

### 2. **Validación de Campos Obligatorios**
- `apartmentId`: Requerido, debe ser un ObjectId válido
- `fechaInicio`: Requerido, formato YYYY-MM-DD
- `fechaFin`: Requerido, formato YYYY-MM-DD
- `numeroHuespedes`: Requerido, número entero mayor a 0
- `nombreCompleto`: Requerido, string no vacío
- `documento`: Requerido, string no vacío

### 3. **Validación de Apartamento**
- Verificar que el `apartmentId` existe en la base de datos
- Si no existe, retornar error `404 Not Found` con mensaje: `"El apartamento especificado no existe"`

### 4. **Validación de Fechas**
- `fechaInicio` debe ser anterior a `fechaFin`
- `fechaInicio` no puede ser anterior a la fecha actual
- Formato de fechas: YYYY-MM-DD
- Si las fechas son inválidas, retornar error `400 Bad Request` con mensaje descriptivo

### 5. **Validación de Disponibilidad**
- Verificar que el apartamento no tenga estadías superpuestas en el rango de fechas solicitado
- Considerar estadías con estado: `pending`, `checked_in` (no considerar `checked_out`)
- Si hay conflicto, retornar error `409 Conflict` con mensaje: `"El apartamento no está disponible en las fechas seleccionadas"`

### 6. **Validación de Número de Huéspedes**
- Debe ser un número entero mayor a 0
- Si es inválido, retornar error `400 Bad Request`

---

## 🔄 Lógica de Negocio

### 1. **Asociación con Usuario**
- Obtener el ID del usuario autenticado desde el token JWT
- Asociar la estadía al usuario mediante el campo `userId` o equivalente
- También asociar el email del usuario desde `req.user.email`

### 2. **Creación del Registro**
Crear un documento en la colección/modelo de estadías (ej: `AirbnbGuest`, `Stay`, `AirbnbStay`) con:

```javascript
{
  userId: ObjectId, // ID del usuario autenticado
  email: String, // Email del usuario autenticado (req.user.email)
  apartmentId: ObjectId, // ID del apartamento
  name: String, // nombreCompleto del request
  guestName: String, // nombreCompleto del request (alias)
  cedula: String, // documento del request
  identification: String, // documento del request (alias)
  phone: String, // telefono del request (opcional)
  numberOfGuests: Number, // numeroHuespedes del request
  guestCount: Number, // numeroHuespedes del request (alias)
  checkInDate: Date, // fechaInicio convertida a Date
  checkOutDate: Date, // fechaFin convertida a Date
  status: String, // "pending" (por defecto)
  notes: String, // notas del request (opcional)
  createdAt: Date, // Fecha de creación
  updatedAt: Date // Fecha de actualización
}
```

### 3. **Notificaciones**
Después de crear la estadía exitosamente:

#### a) Notificar al Propietario del Apartamento
- Buscar el propietario del apartamento (relación `apartment.owner` o similar)
- Enviar notificación con:
  - Título: "Nueva estadía registrada"
  - Mensaje: "Un huésped de Airbnb ha registrado una estadía en tu apartamento [Torre X #Y] del [fechaInicio] al [fechaFin]"
  - Tipo: `"airbnb_stay_registered"` o similar
  - Datos adicionales: ID de la estadía, nombre del huésped, número de huéspedes

#### b) Notificar al Administrador (Opcional)
- Si se requiere, enviar notificación al administrador del conjunto
- Mensaje similar pero indicando que es para revisión/control

### 4. **Relaciones en Base de Datos**
- Asegurar que el modelo tenga relación con `User` (usuario que registra)
- Asegurar que el modelo tenga relación con `Apartment` (apartamento)
- Usar `populate` al retornar la estadía creada para incluir datos del apartamento

---

## 📤 Respuesta Exitosa (200 OK)

### Estructura de Respuesta:

```json
{
  "success": true,
  "message": "Estadía registrada exitosamente",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439010",
    "email": "huesped@example.com",
    "apartmentId": "507f1f77bcf86cd799439011",
    "apartment": {
      "_id": "507f1f77bcf86cd799439011",
      "tower": "A",
      "number": "101",
      "floor": 1,
      "type": "2 habitaciones"
    },
    "name": "Juan Pérez García",
    "cedula": "1234567890",
    "phone": "+57 300 123 4567",
    "numberOfGuests": 2,
    "checkInDate": "2024-02-15T00:00:00.000Z",
    "checkOutDate": "2024-02-20T00:00:00.000Z",
    "status": "pending",
    "notes": "Llegaremos alrededor de las 3 PM",
    "createdAt": "2024-01-10T10:30:00.000Z",
    "updatedAt": "2024-01-10T10:30:00.000Z"
  }
}
```

---

## ❌ Respuestas de Error

### 1. **403 Forbidden - Rol Incorrecto**
```json
{
  "success": false,
  "error": "Solo usuarios con rol AIRBNB_GUEST pueden registrar estadías"
}
```

### 2. **400 Bad Request - Validación de Datos**
```json
{
  "success": false,
  "error": "La fecha de fin debe ser posterior a la fecha de inicio"
}
```

### 3. **404 Not Found - Apartamento No Existe**
```json
{
  "success": false,
  "error": "El apartamento especificado no existe"
}
```

### 4. **409 Conflict - No Disponible**
```json
{
  "success": false,
  "error": "El apartamento no está disponible en las fechas seleccionadas"
}
```

### 5. **401 Unauthorized - Token Inválido**
```json
{
  "success": false,
  "error": "Token de autenticación inválido o expirado"
}
```

### 6. **500 Internal Server Error**
```json
{
  "success": false,
  "error": "Error interno del servidor"
}
```

---

## 🔍 Verificación de Disponibilidad

### Algoritmo Sugerido:

```javascript
// Pseudocódigo para verificar disponibilidad
async function verificarDisponibilidad(apartmentId, fechaInicio, fechaFin) {
  const estadiasExistentes = await Stay.find({
    apartmentId: apartmentId,
    status: { $in: ['pending', 'checked_in'] },
    $or: [
      // Estadía que comienza antes y termina durante el rango solicitado
      {
        checkInDate: { $lt: fechaFin },
        checkOutDate: { $gt: fechaInicio }
      },
      // Estadía que comienza durante el rango solicitado
      {
        checkInDate: { $gte: fechaInicio, $lte: fechaFin }
      },
      // Estadía que contiene completamente el rango solicitado
      {
        checkInDate: { $lte: fechaInicio },
        checkOutDate: { $gte: fechaFin }
      }
    ]
  });

  return estadiasExistentes.length === 0;
}
```

---

## 📝 Ejemplo de Implementación (Node.js/Express)

```javascript
// routes/airbnbRoutes.js o similar

const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Stay = require('../models/Stay'); // o AirbnbGuest, según tu modelo
const Apartment = require('../models/Apartment');
const Notification = require('../models/Notification'); // o tu servicio de notificaciones

router.post('/stays', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // 1. Validar rol
    const userRole = user.role?.toLowerCase();
    if (userRole !== 'airbnb_guest' && userRole !== 'airbnbguest') {
      return res.status(403).json({
        success: false,
        error: 'Solo usuarios con rol AIRBNB_GUEST pueden registrar estadías'
      });
    }

    // 2. Extraer datos del request
    const {
      apartmentId,
      fechaInicio,
      fechaFin,
      numeroHuespedes,
      nombreCompleto,
      documento,
      telefono,
      notas
    } = req.body;

    // 3. Validar campos obligatorios
    if (!apartmentId || !fechaInicio || !fechaFin || !numeroHuespedes || !nombreCompleto || !documento) {
      return res.status(400).json({
        success: false,
        error: 'Faltan campos obligatorios: apartmentId, fechaInicio, fechaFin, numeroHuespedes, nombreCompleto, documento'
      });
    }

    // 4. Validar número de huéspedes
    const numGuests = parseInt(numeroHuespedes);
    if (isNaN(numGuests) || numGuests < 1) {
      return res.status(400).json({
        success: false,
        error: 'El número de huéspedes debe ser un entero mayor a 0'
      });
    }

    // 5. Validar y convertir fechas
    const checkInDate = new Date(fechaInicio);
    const checkOutDate = new Date(fechaFin);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Formato de fechas inválido. Use YYYY-MM-DD'
      });
    }

    if (checkInDate < today) {
      return res.status(400).json({
        success: false,
        error: 'La fecha de inicio no puede ser anterior a hoy'
      });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({
        success: false,
        error: 'La fecha de fin debe ser posterior a la fecha de inicio'
      });
    }

    // 6. Verificar que el apartamento existe
    const apartment = await Apartment.findById(apartmentId);
    if (!apartment) {
      return res.status(404).json({
        success: false,
        error: 'El apartamento especificado no existe'
      });
    }

    // 7. Verificar disponibilidad
    const estadiasExistentes = await Stay.find({
      apartmentId: apartmentId,
      status: { $in: ['pending', 'checked_in'] },
      $or: [
        {
          checkInDate: { $lt: checkOutDate },
          checkOutDate: { $gt: checkInDate }
        }
      ]
    });

    if (estadiasExistentes.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'El apartamento no está disponible en las fechas seleccionadas'
      });
    }

    // 8. Crear la estadía
    const nuevaEstadia = new Stay({
      userId: user.id,
      email: user.email,
      apartmentId: apartmentId,
      name: nombreCompleto.trim(),
      guestName: nombreCompleto.trim(),
      cedula: documento.trim(),
      identification: documento.trim(),
      phone: telefono?.trim() || null,
      numberOfGuests: numGuests,
      guestCount: numGuests,
      checkInDate: checkInDate,
      checkOutDate: checkOutDate,
      status: 'pending',
      notes: notas?.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const estadiaGuardada = await nuevaEstadia.save();

    // 9. Populate para incluir datos del apartamento
    await estadiaGuardada.populate('apartment');

    // 10. Enviar notificación al propietario
    try {
      // Buscar propietario del apartamento
      const owner = await User.findOne({ 
        apartmentId: apartmentId,
        role: { $in: ['owner', 'propietario'] }
      });

      if (owner) {
        await Notification.create({
          userId: owner.id,
          title: 'Nueva estadía registrada',
          message: `Un huésped de Airbnb (${nombreCompleto}) ha registrado una estadía en tu apartamento Torre ${apartment.tower} #${apartment.number} del ${fechaInicio} al ${fechaFin}`,
          type: 'airbnb_stay_registered',
          data: {
            stayId: estadiaGuardada._id,
            guestName: nombreCompleto,
            numberOfGuests: numGuests
          },
          read: false,
          createdAt: new Date()
        });
      }
    } catch (notifyError) {
      console.error('Error al enviar notificación:', notifyError);
      // No fallar la creación si la notificación falla
    }

    // 11. Retornar respuesta exitosa
    res.status(200).json({
      success: true,
      message: 'Estadía registrada exitosamente',
      data: estadiaGuardada
    });

  } catch (error) {
    console.error('Error al registrar estadía:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor'
    });
  }
});

module.exports = router;
```

---

## 🗄️ Consideraciones del Modelo de Datos

### Campos Recomendados para el Modelo Stay/AirbnbGuest:

```javascript
{
  userId: { type: ObjectId, ref: 'User', required: true },
  email: { type: String, required: true },
  apartmentId: { type: ObjectId, ref: 'Apartment', required: true },
  name: { type: String, required: true },
  guestName: { type: String }, // Alias para compatibilidad
  cedula: { type: String, required: true },
  identification: { type: String }, // Alias para compatibilidad
  phone: { type: String },
  numberOfGuests: { type: Number, required: true, min: 1 },
  guestCount: { type: Number }, // Alias para compatibilidad
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'checked_in', 'checked_out'],
    default: 'pending'
  },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

---

## 🔔 Sistema de Notificaciones

### Estructura de Notificación para Propietario:

```javascript
{
  userId: ObjectId, // ID del propietario
  title: "Nueva estadía registrada",
  message: "Un huésped de Airbnb (Juan Pérez García) ha registrado una estadía en tu apartamento Torre A #101 del 2024-02-15 al 2024-02-20",
  type: "airbnb_stay_registered",
  data: {
    stayId: ObjectId,
    guestName: "Juan Pérez García",
    numberOfGuests: 2,
    checkInDate: Date,
    checkOutDate: Date
  },
  read: false,
  createdAt: Date
}
```

---

## 🧪 Casos de Prueba Sugeridos

1. ✅ Usuario con rol AIRBNB_GUEST registra estadía exitosamente
2. ✅ Usuario con otro rol intenta registrar (debe fallar con 403)
3. ✅ Validación de apartamento inexistente (debe fallar con 404)
4. ✅ Validación de fechas inválidas (debe fallar con 400)
5. ✅ Validación de disponibilidad (debe fallar con 409 si hay conflicto)
6. ✅ Notificación enviada al propietario
7. ✅ Campos opcionales (telefono, notas) funcionan correctamente
8. ✅ Múltiples estadías no superpuestas en el mismo apartamento

---

## 📌 Notas Adicionales

1. **Compatibilidad con Frontend:** El frontend ya está implementado y espera este endpoint exacto: `POST /api/airbnb/stays`

2. **Formato de Fechas:** El frontend envía fechas en formato `YYYY-MM-DD` como strings. Convertir a objetos `Date` en el backend.

3. **Alias de Campos:** Se recomienda mantener alias (ej: `name`/`guestName`, `cedula`/`identification`) para compatibilidad con código existente.

4. **Seguridad:** Asegurar que el middleware `authenticateToken` valide correctamente el token JWT.

5. **Logs:** Considerar agregar logs para auditoría de registros de estadías.

---

## ✅ Checklist de Implementación

- [ ] Crear ruta `POST /api/airbnb/stays`
- [ ] Implementar middleware de autenticación
- [ ] Validar rol AIRBNB_GUEST
- [ ] Validar campos obligatorios
- [ ] Validar existencia de apartamento
- [ ] Validar formato y lógica de fechas
- [ ] Implementar verificación de disponibilidad
- [ ] Crear registro en base de datos
- [ ] Implementar notificación al propietario
- [ ] Implementar notificación al administrador (opcional)
- [ ] Retornar respuesta con datos completos (con populate)
- [ ] Manejar errores apropiadamente
- [ ] Probar todos los casos de uso
- [ ] Documentar en Swagger/Postman (opcional)

---

**Fecha de creación:** 2024-01-10  
**Versión:** 1.0  
**Autor:** Frontend Team

