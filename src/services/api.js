import axios from "axios";
import API_BASE_URL from "../config/api";

const API = API_BASE_URL; 



// LOGIN
export const login = async (email, password) => {
  try {
    const res = await axios.post(`${API}/api/auth/login`, { email, password });
    // el backend devuelve los datos en res.data.data
    return res.data.data;
  } catch (err) {
    console.error("Error en login:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// GET ALL APARTMENTS
export const getApartments = async (token) => {
  try {
    const res = await axios.get(`${API}/api/apartments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data; // ajusta si tu backend devuelve otra estructura
  } catch (err) {
    console.error(
      "Error al obtener apartamentos:",
      err.response?.data || err.message
    );
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// CREATE APARTMENT
export const createApartment = async (apartmentData, token) => {
  try {
    const res = await axios.post(`${API}/api/apartments`, apartmentData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data; // para mostrar apartamento creado
  } catch (err) {
    console.error(
      "Error al crear apartamento:",
      err.response?.data || err.message
    );
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// EDITAR APARTAMENTO
export const updateApartment = async (id, apartmentData, token) => {
  try {
    const res = await axios.put(`${API}/api/apartments/${id}`, apartmentData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error(
      "Error al actualizar apartamento:",
      err.response?.data || err.message
    );
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// ELIMINAR APARTAMENTO
export const deleteApartment = async (id, token) => {
  try {
    const res = await axios.delete(`${API}/api/apartments/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error(
      "Error al eliminar apartamento:",
      err.response?.data || err.message
    );
    throw err.response?.data || { error: "Error de conexión" };
  }
};

export const createPayment = async (paymentData, token) => {
  try {
    const res = await axios.post(`${API}/api/payments`, paymentData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

export const getPayments = async (token, month) => {
  try {
    const res = await axios.get(
      `${API}/api/payments${month ? `?month=${month}` : ""}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

export const registerPaymentAsPaid = async (paymentId, token) => {
  try {
    const res = await axios.put(
      `${API}/api/payments/${paymentId}/pay`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

export const getUsers = async (token) => {
  try {
    const res = await axios.get(`${API}/api/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data; // ajusta si tu backend devuelve otra estructura
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

export const getEvents = async (token) => {
  try {
    const res = await axios.get(`${API}/api/maintenance`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

export const createEvent = async (payload, token) => {
  try {
    const res = await axios.post(`${API}/api/maintenance`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// NUEVO: Eliminar mantenimiento por id
export const deleteEvent = async (id, token) => {
  try {
    const res = await axios.delete(`${API}/api/maintenance/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data; // Devuelve mensaje de éxito
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Editar evento/mantenimiento
export const updateEvent = async (id, payload, token) => {
  try {
    const res = await axios.put(`${API}/api/maintenance/${id}`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Obtener reportes del propietario autenticado
export const getMyReports = async (token) => {
  try {
    const res = await axios.get(`${API}/api/damage-reports/my-reports`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error(
      "Error al obtener reportes de daño:",
      err.response?.data || err.message
    );
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Crear un nuevo reporte de daño
export const createDamageReport = async (payload, token) => {
  try {
    const res = await axios.post(`${API}/api/damage-reports`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error(
      "Error al crear reporte de daño:",
      err.response?.data || err.message
    );
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// ==================== REPORTES - ADMIN ====================
// Obtener todos los reportes (admin)
export const getAllReports = async (token) => {
  try {
    const res = await axios.get(`${API}/api/damage-reports`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al obtener todos los reportes:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Actualizar estado de un reporte
export const updateReportStatus = async (reportId, status, token) => {
  try {
    const res = await axios.put(
      `${API}/api/damage-reports/${reportId}`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    console.error("Error al actualizar reporte:", err.response?.data || err.message);
    // Mejorar el manejo de errores para devolver mensajes más claros
    if (err.response?.data) {
      throw err.response.data;
    } else if (err.message) {
      throw { error: err.message };
    } else {
      throw { error: "Error de conexión. Verifica tu conexión a internet." };
    }
  }
};

// Marcar reporte como resuelto
export const resolveReport = async (reportId, token) => {
  try {
    const res = await axios.put(
      `${API}/api/damage-reports/${reportId}/resolve`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    console.error("Error al resolver reporte:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// ==================== AIRBNB GUESTS ====================
// Obtener todos los huéspedes Airbnb
// Nota: Puede retornar 403 si el usuario no tiene permisos (ej: huéspedes de Airbnb)
export const getAirbnbGuests = async (token) => {
  try {
    const res = await axios.get(`${API}/api/airbnb/guests`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    // Preservar el statusCode para que getMyAirbnbGuestInfo pueda manejarlo
    if (err.response?.status === 403) {
      throw { ...err.response?.data, statusCode: 403 };
    }
    console.error("Error al obtener huéspedes Airbnb:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Obtener información del huésped actual (por email o userId)
// Nota: Si el usuario no tiene permisos (403), retorna null silenciosamente
export const getMyAirbnbGuestInfo = async (token, userEmail) => {
  try {
    // Obtener todos los huéspedes y filtrar por email del usuario autenticado
    const allGuests = await getAirbnbGuests(token);
    const myGuest = allGuests.find(
      (guest) => guest.email === userEmail || guest.guestEmail === userEmail
    );
    return myGuest || null;
  } catch (err) {
    // Si es error 403 (permisos insuficientes), retornar null silenciosamente
    // Los huéspedes de Airbnb pueden no tener permisos para ver la lista completa
    if (err.response?.status === 403 || err.statusCode === 403) {
      console.log("Usuario sin permisos para obtener lista de huéspedes. Esto es normal para huéspedes de Airbnb.");
      return null;
    }
    console.error("Error al obtener información del huésped:", err.response?.data || err.message || err);
    return null; // Retornar null si no se encuentra o hay error
  }
};

// Obtener mis estadías (para usuarios AIRBNB_GUEST)
export const getMyStays = async (token) => {
  try {
    console.log("📡 [getMyStays] Iniciando llamada al endpoint /api/airbnb/stays/my-stays");
    console.log("📡 [getMyStays] Token presente:", !!token);
    console.log("📡 [getMyStays] URL completa:", `${API}/api/airbnb/stays/my-stays`);
    
    const res = await axios.get(`${API}/api/airbnb/stays/my-stays`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    console.log("✅ [getMyStays] Respuesta recibida - Status:", res.status);
    console.log("✅ [getMyStays] Respuesta recibida - Data:", JSON.stringify(res.data, null, 2));
    
    // El backend puede devolver los datos en res.data.data o directamente en res.data
    const stays = res.data.data || res.data || [];
    
    console.log("✅ [getMyStays] Estadías obtenidas:", Array.isArray(stays) ? stays.length : "No es un array");
    
    // Si es un array vacío, retornar null para que la UI muestre "No hay estadía registrada"
    if (Array.isArray(stays) && stays.length === 0) {
      console.log("ℹ️ [getMyStays] Array vacío - No hay estadías registradas");
      return null;
    }
    
    // Si hay estadías, retornar la primera (o el array completo según lo que necesite la UI)
    // Por ahora retornamos el primer elemento si es un array, o el objeto directamente
    return Array.isArray(stays) ? stays[0] : stays;
  } catch (err) {
    console.error("❌ [getMyStays] Error al obtener mis estadías:");
    console.error("❌ [getMyStays] Status:", err.response?.status);
    console.error("❌ [getMyStays] Status Text:", err.response?.statusText);
    console.error("❌ [getMyStays] Response Data:", err.response?.data);
    console.error("❌ [getMyStays] Error Message:", err.message);
    
    // Si es error 404 o 403, retornar null en lugar de lanzar error
    if (err.response?.status === 404 || err.response?.status === 403) {
      console.log("ℹ️ [getMyStays] No se encontraron estadías o sin permisos - retornando null");
      return null;
    }
    
    // Para otros errores, lanzar el error para que el componente lo maneje
    if (err.response?.data) {
      throw err.response.data;
    } else if (err.message) {
      throw { error: err.message };
    } else {
      throw { error: "Error de conexión. Verifica tu conexión a internet." };
    }
  }
};

// Obtener huéspedes activos
export const getActiveAirbnbGuests = async (token) => {
  try {
    const res = await axios.get(`${API}/api/airbnb/guests/active`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al obtener huéspedes activos:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Crear huésped Airbnb
export const createAirbnbGuest = async (guestData, token) => {
  try {
    const res = await axios.post(`${API}/api/airbnb/guests`, guestData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al crear huésped Airbnb:", err.response?.data || err.message);
    // Mejorar el manejo de errores para devolver mensajes más claros
    if (err.response?.data) {
      throw err.response.data;
    } else if (err.message) {
      throw { error: err.message };
    } else {
      throw { error: "Error de conexión. Verifica tu conexión a internet." };
    }
  }
};

// Registrar estadía (para usuarios AIRBNB_GUEST)
export const registerStay = async (stayData, token) => {
  console.log("📡 [registerStay] Función llamada con:", stayData);
  console.log("📡 [registerStay] Token presente:", !!token);
  
  try {
    // Validar que los campos requeridos estén presentes
    const requiredFields = ['apartmentId', 'fullName', 'document', 'numberOfGuests', 'checkInDate', 'checkOutDate'];
    const missingFields = requiredFields.filter(field => !stayData[field]);
    
    if (missingFields.length > 0) {
      console.log("❌ [registerStay] Campos faltantes:", missingFields);
      throw new Error(`Campos faltantes: ${missingFields.join(', ')}`);
    }
    console.log("✅ [registerStay] Todos los campos requeridos presentes");

    // Preparar el body exactamente como lo espera el backend
    const requestBody = {
      apartmentId: stayData.apartmentId,
      fullName: stayData.fullName,
      document: stayData.document,
      numberOfGuests: stayData.numberOfGuests,
      checkInDate: stayData.checkInDate,
      checkOutDate: stayData.checkOutDate,
      ...(stayData.phone && { phone: stayData.phone }),
      ...(stayData.notes && { notes: stayData.notes }),
    };

    console.log("🚀 [API] Iniciando registro de estadía...");
    console.log("🚀 [API] URL:", `${API}/api/airbnb/stays`);
    console.log("🚀 [API] Token presente:", !!token);
    console.log("🚀 [API] Request Body (formato backend):", JSON.stringify(requestBody, null, 2));
    console.log("🚀 [API] Verificación de campos:");
    console.log("  - apartmentId:", requestBody.apartmentId, typeof requestBody.apartmentId);
    console.log("  - fullName:", requestBody.fullName, typeof requestBody.fullName);
    console.log("  - document:", requestBody.document, typeof requestBody.document);
    console.log("  - numberOfGuests:", requestBody.numberOfGuests, typeof requestBody.numberOfGuests);
    console.log("  - checkInDate:", requestBody.checkInDate, typeof requestBody.checkInDate);
    console.log("  - checkOutDate:", requestBody.checkOutDate, typeof requestBody.checkOutDate);
    console.log("  - phone:", requestBody.phone || "undefined");
    console.log("  - notes:", requestBody.notes || "undefined");
    
    const config = {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    };
    
    console.log("🚀 [API] Enviando petición POST...");
    console.log("🚀 [API] URL completa:", `${API}/api/airbnb/stays`);
    console.log("🚀 [API] Request Body final:", JSON.stringify(requestBody, null, 2));
    
    const res = await axios.post(`${API}/api/airbnb/stays`, requestBody, config);
    
    console.log("✅ [API] Respuesta recibida - Status:", res.status);
    console.log("✅ [API] Respuesta recibida - Headers:", res.headers);
    console.log("✅ [API] Respuesta recibida - Data:", JSON.stringify(res.data, null, 2));
    
    if (res.data && res.data.data) {
      return res.data.data;
    } else if (res.data) {
      return res.data;
    } else {
      return res;
    }
  } catch (err) {
    console.error("❌ [API] Error al registrar estadía:");
    console.error("❌ [API] Status:", err.response?.status);
    console.error("❌ [API] Status Text:", err.response?.statusText);
    console.error("❌ [API] Response Data:", err.response?.data);
    console.error("❌ [API] Error Message:", err.message);
    
    if (err.response?.data) {
      throw err.response.data;
    } else if (err.message) {
      throw { error: err.message };
    } else {
      throw { error: "Error de conexión. Verifica tu conexión a internet." };
    }
  }
};

// Check-in de huésped
export const checkInAirbnbGuest = async (guestId, token) => {
  try {
    const res = await axios.put(
      `${API}/api/airbnb/guests/${guestId}/checkin`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    console.error("Error al hacer check-in:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Check-out de huésped
export const checkOutAirbnbGuest = async (guestId, token) => {
  try {
    const res = await axios.put(
      `${API}/api/airbnb/guests/${guestId}/checkout`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    console.error("Error al hacer check-out:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Eliminar huésped Airbnb
export const deleteAirbnbGuest = async (guestId, token) => {
  try {
    const res = await axios.delete(`${API}/api/airbnb/guests/${guestId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("Error al eliminar huésped:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// ==================== USUARIOS - CRUD ====================
// Crear usuario
export const createUser = async (userData, token) => {
  try {
    const res = await axios.post(`${API}/api/users`, userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al crear usuario:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Actualizar usuario
export const updateUser = async (userId, userData, token) => {
  try {
    const res = await axios.put(`${API}/api/users/${userId}`, userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al actualizar usuario:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Eliminar usuario
export const deleteUser = async (userId, token) => {
  try {
    const res = await axios.delete(`${API}/api/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err) {
    console.error("Error al eliminar usuario:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Asignar rol a usuario
// Nota: Si el endpoint no existe (404), se maneja silenciosamente
export const assignUserRole = async (userId, role, token) => {
  try {
    const res = await axios.put(
      `${API}/api/users/${userId}/role`,
      { role },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    // Si el endpoint no existe (404), lanzamos el error para que el componente lo maneje
    if (err.response?.status === 404) {
      console.log("Endpoint de cambio de rol no disponible en el backend");
      throw { ...err.response?.data, statusCode: 404 };
    }
    console.error("Error al asignar rol:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// ==================== PAGOS - HISTORIAL ====================
// Obtener pagos del usuario autenticado
// Nota: El backend devuelve todos los pagos, filtramos por el usuario autenticado
export const getMyPayments = async (token) => {
  try {
    // Usar la ruta existente que devuelve todos los pagos
    const res = await axios.get(`${API}/api/payments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const allPayments = res.data.data || [];
    
    // Obtener el usuario del token para filtrar sus pagos
    // Si el backend no filtra automáticamente, necesitamos el userId
    // Por ahora devolvemos todos los pagos y el componente filtrará
    return allPayments;
  } catch (err) {
    // Si es error 403 (permisos insuficientes), devolvemos array vacío en lugar de lanzar error
    // Esto permite que la UI muestre un mensaje apropiado
    if (err.response?.status === 403) {
      console.log("Permisos insuficientes para obtener pagos. El usuario puede no tener acceso a esta funcionalidad.");
      return []; // Retornamos array vacío para que la UI maneje el caso
    }
    console.error("Error al obtener mis pagos:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Obtener pagos por usuario específico
export const getPaymentsByUser = async (userId, token) => {
  try {
    const res = await axios.get(`${API}/api/payments/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al obtener pagos por usuario:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// ==================== NOTIFICACIONES ====================
// Obtener notificaciones desde BD
export const getNotifications = async (token) => {
  try {
    const res = await axios.get(`${API}/api/notifications`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al obtener notificaciones:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Crear notificación manual
export const createNotification = async (notificationData, token) => {
  try {
    const res = await axios.post(`${API}/api/notifications`, notificationData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al crear notificación:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Marcar notificación como leída
// Nota: Si el endpoint no existe en el backend (404), se maneja silenciosamente
export const markNotificationAsRead = async (notificationId, token) => {
  try {
    const res = await axios.put(
      `${API}/api/notifications/${notificationId}/read`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (err) {
    // Si el endpoint no existe (404), no lanzamos error para no interrumpir la UX
    // El backend aún no tiene implementado este endpoint
    if (err.response?.status === 404) {
      console.log("Endpoint de marcar notificación como leída no disponible en el backend");
      return null; // Retornamos null en lugar de lanzar error
    }
    console.error("Error al marcar notificación:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};

// Enviar notificación a usuarios específicos
export const sendNotificationToUsers = async (notificationData, token) => {
  try {
    const res = await axios.post(`${API}/api/notifications/send`, notificationData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error("Error al enviar notificación:", err.response?.data || err.message);
    throw err.response?.data || { error: "Error de conexión" };
  }
};