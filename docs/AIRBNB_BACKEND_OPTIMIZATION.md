# 🔧 Optimizaciones Opcionales para el Backend - Airbnb

## Resumen

Los cambios realizados en el frontend **NO requieren modificaciones obligatorias** en el backend. Todo funciona con los endpoints existentes. Sin embargo, hay **optimizaciones recomendadas** para mejorar el rendimiento y la seguridad.

---

## ✅ Funcionalidad Actual (Sin Cambios Necesarios)

### **Lo que funciona ahora:**

1. **`getMyAirbnbGuestInfo`** - Obtiene información del huésped actual
   - **Cómo funciona:** Llama a `GET /api/airbnb/guests` (obtiene todos) y filtra por email en el frontend
   - **Estado:** ✅ Funciona correctamente
   - **Problema:** Ineficiente si hay muchos huéspedes (trae todos y filtra)

2. **`EventListScreen`** - Ver eventos del conjunto
   - **Endpoint usado:** `GET /api/maintenance`
   - **Estado:** ✅ Ya existe y funciona

3. **`MyStayInfoScreen`** - Ver información de estadía
   - **Endpoint usado:** `GET /api/airbnb/guests` (filtrado en frontend)
   - **Estado:** ✅ Funciona correctamente

---

## 🚀 Optimización Recomendada (Opcional)

### **Problema Actual:**

La función `getMyAirbnbGuestInfo` obtiene **TODOS** los huéspedes de Airbnb y luego filtra por email en el frontend. Esto es ineficiente porque:

- Trae datos innecesarios (todos los huéspedes)
- Consume más ancho de banda
- Puede ser lento si hay muchos huéspedes registrados
- Expone información de otros huéspedes al frontend

### **Solución Recomendada: Crear Endpoint Específico**

**Endpoint sugerido:** `GET /api/airbnb/guests/my-info` o `GET /api/airbnb/guests/me`

**Implementación sugerida:**

```javascript
// En tu archivo de rutas (ej: routes/airbnbRoutes.js)

// Opción 1: Endpoint específico para "mi información"
router.get('/my-info', authenticateToken, async (req, res) => {
  try {
    const userEmail = req.user.email; // Email del usuario autenticado
    const userId = req.user.id; // ID del usuario autenticado

    // Buscar huésped por email o userId
    const guest = await AirbnbGuest.findOne({
      $or: [
        { email: userEmail },
        { guestEmail: userEmail },
        { userId: userId }
      ]
    }).populate('apartment');

    if (!guest) {
      return res.status(404).json({
        success: false,
        error: 'No se encontró información de estadía para este usuario'
      });
    }

    res.json({
      success: true,
      data: guest
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Opción 2: Modificar el endpoint existente para filtrar por usuario autenticado
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // Si el usuario es huésped de Airbnb, devolver solo su información
    if (user.role === 'AIRBNB_GUEST' || user.role === 'airbnb_guest') {
      const myGuest = await AirbnbGuest.findOne({
        $or: [
          { email: user.email },
          { guestEmail: user.email },
          { userId: user.id }
        ]
      }).populate('apartment');
      
      return res.json({
        success: true,
        data: myGuest ? [myGuest] : []
      });
    }
    
    // Si es admin/propietario, devolver todos
    const guests = await AirbnbGuest.find().populate('apartment');
    res.json({
      success: true,
      data: guests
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

## 📋 Comparación: Actual vs Optimizado

| Aspecto | Implementación Actual | Implementación Optimizada |
|---------|----------------------|---------------------------|
| **Endpoint usado** | `GET /api/airbnb/guests` (todos) | `GET /api/airbnb/guests/my-info` (solo el mío) |
| **Datos transferidos** | Todos los huéspedes | Solo el huésped actual |
| **Rendimiento** | ⚠️ Puede ser lento con muchos datos | ✅ Rápido siempre |
| **Seguridad** | ⚠️ Expone datos de otros huéspedes | ✅ Solo datos propios |
| **Código backend** | ✅ No requiere cambios | ⚠️ Requiere implementar endpoint |

---

## 🔄 Cambio en el Frontend (Si implementas la optimización)

Si decides implementar el endpoint optimizado, actualiza el frontend:

```javascript
// En src/services/api.js

// Reemplazar getMyAirbnbGuestInfo con:
export const getMyAirbnbGuestInfo = async (token) => {
  try {
    const res = await axios.get(`${API}/api/airbnb/guests/my-info`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    if (err.response?.status === 404) {
      return null; // No se encontró información
    }
    console.error("Error al obtener información del huésped:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};
```

Y actualizar `MyStayInfoScreen.js`:

```javascript
// Cambiar de:
const info = await getMyAirbnbGuestInfo(token, user?.email);

// A:
const info = await getMyAirbnbGuestInfo(token);
```

---

## ✅ Conclusión

### **¿Es obligatorio cambiar el backend?**

**NO.** La implementación actual funciona correctamente con los endpoints existentes.

### **¿Es recomendable cambiar el backend?**

**SÍ, pero es opcional.** La optimización mejora:
- ✅ Rendimiento (menos datos transferidos)
- ✅ Seguridad (no expone datos de otros huéspedes)
- ✅ Escalabilidad (funciona bien con muchos huéspedes)

### **¿Cuándo implementar la optimización?**

- Si tienes muchos huéspedes registrados (>50)
- Si quieres mejorar la seguridad
- Si notas que la pantalla "Mi Estadía" carga lento
- Si quieres seguir mejores prácticas de desarrollo

---

## 📝 Resumen de Endpoints Usados

### **Endpoints que ya existen y se usan:**
- ✅ `GET /api/airbnb/guests` - Obtener todos los huéspedes
- ✅ `GET /api/maintenance` - Obtener eventos
- ✅ `GET /api/notifications` - Obtener notificaciones

### **Endpoint recomendado (opcional):**
- ⭐ `GET /api/airbnb/guests/my-info` - Obtener solo mi información

---

## 🎯 Recomendación Final

**Para producción:** Implementa el endpoint optimizado `GET /api/airbnb/guests/my-info` para mejor rendimiento y seguridad.

**Para desarrollo/testing:** La implementación actual es suficiente y funciona correctamente.






