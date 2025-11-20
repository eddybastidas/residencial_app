import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useContext, useEffect, useState } from "react";
import { Alert, Modal, ScrollView, Text, TextInput, View } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { getApartments, registerStay } from "../../services/api";
import AnimatedButton from "../../components/AnimatedButton";
import styles from "./AirbnbStyles";

export default function StayRegistrationForm({ visible, onClose, onSuccess }) {
  const { token, user } = useContext(AuthContext);
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [documento, setDocumento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [numeroHuespedes, setNumeroHuespedes] = useState("1");
  const [selectedApartment, setSelectedApartment] = useState("");
  const [apartments, setApartments] = useState([]);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [notas, setNotas] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchApartments();
    // Prellenar con datos del usuario si están disponibles
    if (user) {
      if (user.name) setNombreCompleto(user.name);
      if (user.email) {
        // El email se enviará automáticamente desde el backend usando el token
      }
    }
  }, [user]);

  const fetchApartments = async () => {
    try {
      const data = await getApartments(token);
      setApartments(data);
    } catch (err) {
      console.error("Error al obtener apartamentos:", err);
      Alert.alert("Error", "No se pudieron cargar los apartamentos. Por favor, intenta nuevamente.");
    }
  };

  const handleSubmit = async () => {
    console.log("📝 handleSubmit ejecutado");
    console.log("Campos actuales:", {
      nombreCompleto,
      documento,
      telefono,
      numeroHuespedes,
      selectedApartment,
      fechaInicio,
      fechaFin,
      notas
    });
    // Prevenir múltiples envíos
    if (loading) {
      console.log("⚠️ Ya hay una petición en curso, ignorando...");
      return;
    }
    console.log("✅ Validación: loading = false");

    // Validar token
    if (!token) {
      console.log("❌ Validación fallida: token no disponible");
      Alert.alert("Error de autenticación", "No se encontró el token de autenticación. Por favor, inicia sesión nuevamente.");
      return;
    }
    console.log("✅ Validación: token presente");

    // Validar campos obligatorios
    if (!nombreCompleto || nombreCompleto.trim() === "") {
      console.log("❌ Validación fallida: nombreCompleto vacío");
      Alert.alert("Campo requerido", "Debes ingresar tu nombre completo.");
      return;
    }
    console.log("✅ Validación: nombreCompleto OK");

    if (!documento || documento.trim() === "") {
      console.log("❌ Validación fallida: documento vacío");
      Alert.alert("Campo requerido", "Debes ingresar tu documento de identidad.");
      return;
    }
    console.log("✅ Validación: documento OK");

    if (!selectedApartment) {
      console.log("❌ Validación fallida: selectedApartment vacío");
      Alert.alert("Campo requerido", "Debes seleccionar el apartamento donde te hospedarás.");
      return;
    }
    console.log("✅ Validación: selectedApartment OK");

    // Validar número de huéspedes
    const numGuests = parseInt(numeroHuespedes, 10);
    if (isNaN(numGuests) || numGuests < 1) {
      console.log("❌ Validación fallida: numeroHuespedes inválido", numeroHuespedes);
      Alert.alert("Error de validación", "El número de huéspedes debe ser al menos 1.");
      return;
    }
    console.log("✅ Validación: numeroHuespedes OK =", numGuests);

    // Validar fechas
    if (!fechaInicio || fechaInicio.trim() === "") {
      console.log("❌ Validación fallida: fechaInicio vacía");
      Alert.alert("Campo requerido", "Debes ingresar la fecha de inicio de tu estadía.");
      return;
    }
    console.log("✅ Validación: fechaInicio OK =", fechaInicio);

    if (!fechaFin || fechaFin.trim() === "") {
      console.log("❌ Validación fallida: fechaFin vacía");
      Alert.alert("Campo requerido", "Debes ingresar la fecha de fin de tu estadía.");
      return;
    }
    console.log("✅ Validación: fechaFin OK =", fechaFin);

    // Validar formato de fechas
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(fechaInicio)) {
      console.log("❌ Validación fallida: formato fechaInicio inválido", fechaInicio);
      Alert.alert("Error de formato", "La fecha de inicio debe tener el formato YYYY-MM-DD (ejemplo: 2024-01-15).");
      return;
    }
    console.log("✅ Validación: formato fechaInicio OK");

    if (!dateRegex.test(fechaFin)) {
      console.log("❌ Validación fallida: formato fechaFin inválido", fechaFin);
      Alert.alert("Error de formato", "La fecha de fin debe tener el formato YYYY-MM-DD (ejemplo: 2024-01-20).");
      return;
    }
    console.log("✅ Validación: formato fechaFin OK");

    // Validar que fechaFin sea posterior a fechaInicio
    const fechaInicioDate = new Date(fechaInicio);
    const fechaFinDate = new Date(fechaFin);
    
    if (fechaFinDate <= fechaInicioDate) {
      console.log("❌ Validación fallida: fechaFin no es posterior a fechaInicio");
      Alert.alert("Error de fechas", "La fecha de fin debe ser posterior a la fecha de inicio.");
      return;
    }
    console.log("✅ Validación: fechaFin posterior a fechaInicio OK");

    console.log("✅ Todas las validaciones pasaron, estableciendo loading = true");
    setLoading(true);

    try {
      // Construir el objeto con los nombres que espera el backend
      const stayData = {
        apartmentId: selectedApartment,
        fullName: nombreCompleto.trim(),
        document: documento.trim(),
        numberOfGuests: numGuests,
        checkInDate: fechaInicio.trim(),
        checkOutDate: fechaFin.trim(),
        phone: telefono.trim() || undefined,
        notes: notas.trim() || undefined,
      };

      // Validar que apartmentId esté presente
      if (!stayData.apartmentId) {
        throw new Error("El apartamento es requerido");
      }

      console.log("=== REGISTRO DE ESTADÍA (FORMULARIO) ===");
      console.log("Token disponible:", !!token);
      console.log("Usuario:", user?.email);
      console.log("📦 Datos a enviar (formato backend):", JSON.stringify(stayData, null, 2));
      console.log("📦 apartmentId:", stayData.apartmentId);
      console.log("📦 fullName:", stayData.fullName);
      console.log("📦 document:", stayData.document);
      console.log("📦 numberOfGuests:", stayData.numberOfGuests);
      console.log("📦 checkInDate:", stayData.checkInDate);
      console.log("📦 checkOutDate:", stayData.checkOutDate);
      
      console.log("📡 Llamando registerStay con:", stayData);
      const result = await registerStay(stayData, token);
      console.log("📡 Respuesta de registerStay:", result);
      
      console.log("✅ Estadía registrada exitosamente:", result);
      
      Alert.alert(
        "¡Estadía registrada!",
        "Tu estadía ha sido registrada correctamente. Se enviará una notificación al propietario del apartamento.",
        [
          {
            text: "OK",
            onPress: () => {
              // Limpiar formulario
              setNombreCompleto("");
              setDocumento("");
              setTelefono("");
              setNumeroHuespedes("1");
              setSelectedApartment("");
              setFechaInicio("");
              setFechaFin("");
              setNotas("");
              
              if (onSuccess) {
                onSuccess(result);
              }
              if (onClose) {
                onClose();
              }
            },
          },
        ]
      );
    } catch (err) {
      console.error("Error completo al registrar estadía:", err);
      
      let errorMessage = "No se pudo registrar la estadía.";
      
      if (err?.error) {
        errorMessage = err.error;
      } else if (err?.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }

      // Mensajes más amigables para errores comunes
      if (errorMessage.toLowerCase().includes("apartment") || errorMessage.toLowerCase().includes("apartamento")) {
        errorMessage = "El apartamento seleccionado no es válido o no está disponible.";
      } else if (errorMessage.toLowerCase().includes("disponibilidad") || errorMessage.toLowerCase().includes("availability") || errorMessage.toLowerCase().includes("ocupado")) {
        errorMessage = "El apartamento no está disponible en las fechas seleccionadas. Por favor, elige otras fechas.";
      } else if (errorMessage.toLowerCase().includes("unauthorized") || errorMessage.toLowerCase().includes("token") || errorMessage.toLowerCase().includes("rol")) {
        errorMessage = "No tienes permisos para registrar estadías. Verifica que tu cuenta tenga el rol correcto.";
      } else if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("conexión") || errorMessage.toLowerCase().includes("connection")) {
        errorMessage = "Error de conexión. Verifica tu conexión a internet y que el servidor esté funcionando.";
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) {
    return null;
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            <Ionicons name="calendar-outline" size={19} color="#2586b8" /> Registrar Mi Estadía
          </Text>
          <ScrollView style={{ width: "100%" }} keyboardShouldPersistTaps="handled">
            <Text style={styles.inputLabel}>Nombre completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Tu nombre completo"
              value={nombreCompleto}
              onChangeText={setNombreCompleto}
              autoCapitalize="words"
            />

            <Text style={styles.inputLabel}>Documento de identidad *</Text>
            <TextInput
              style={styles.input}
              placeholder="Número de cédula o identificación"
              value={documento}
              onChangeText={setDocumento}
              keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>Teléfono</Text>
            <TextInput
              style={styles.input}
              placeholder="Número de contacto (opcional)"
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Número de huéspedes *</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              value={numeroHuespedes}
              onChangeText={setNumeroHuespedes}
              keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>Apartamento *</Text>
            <View style={[styles.input, { marginBottom: 10 }]}>
              <Picker
                selectedValue={selectedApartment}
                onValueChange={setSelectedApartment}
                style={{ width: "100%" }}
              >
                <Picker.Item label="Selecciona apartamento..." value="" />
                {apartments.map((apt) => (
                  <Picker.Item
                    key={apt.id}
                    label={`Torre ${apt.tower} #${apt.number}${apt.floor ? ` - Piso ${apt.floor}` : ""}`}
                    value={apt.id}
                  />
                ))}
              </Picker>
            </View>

            <Text style={styles.inputLabel}>Fecha de inicio * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-15"
              value={fechaInicio}
              onChangeText={setFechaInicio}
            />

            <Text style={styles.inputLabel}>Fecha de fin * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-20"
              value={fechaFin}
              onChangeText={setFechaFin}
            />

            <Text style={styles.inputLabel}>Notas adicionales</Text>
            <TextInput
              style={[styles.input, { minHeight: 80, textAlignVertical: "top" }]}
              placeholder="Información adicional que quieras compartir (opcional)"
              value={notas}
              onChangeText={setNotas}
              multiline
              numberOfLines={4}
            />

            <AnimatedButton 
              style={[styles.formButton, loading && { opacity: 0.6 }]} 
              onPress={() => {
                console.log("🔘 Botón 'Registrar Estadía' presionado en el formulario");
                handleSubmit();
              }}
              disabled={loading}
            >
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={styles.formButtonText}>
                {loading ? "Registrando..." : "Registrar Estadía"}
              </Text>
            </AnimatedButton>
            <AnimatedButton style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </AnimatedButton>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

