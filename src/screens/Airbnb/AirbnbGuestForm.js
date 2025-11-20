import { Ionicons } from "@expo/vector-icons";
import { useContext, useState, useEffect } from "react";
import { Alert, Modal, Text, TextInput, TouchableOpacity, View, ScrollView } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { createAirbnbGuest } from "../../services/api";
import { getApartments } from "../../services/api";
import { Picker } from "@react-native-picker/picker";
import styles from "./AirbnbStyles";

export default function AirbnbGuestForm({ onClose, guest, mode = "create" }) {
  const { token } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cedula, setCedula] = useState("");
  const [numberOfGuests, setNumberOfGuests] = useState("1");
  const [selectedApartment, setSelectedApartment] = useState("");
  const [apartments, setApartments] = useState([]);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchApartments();
    if (mode === "edit" && guest) {
      setName(guest.name || guest.guestName || "");
      setEmail(guest.email || guest.guestEmail || "");
      setPhone(guest.phone || "");
      setCedula(guest.cedula || guest.identification || "");
      setNumberOfGuests(String(guest.numberOfGuests || guest.guestCount || "1"));
      setSelectedApartment(guest.apartmentId || "");
      setCheckInDate(
        guest.checkInDate
          ? new Date(guest.checkInDate).toISOString().split("T")[0]
          : ""
      );
      setCheckOutDate(
        guest.checkOutDate
          ? new Date(guest.checkOutDate).toISOString().split("T")[0]
          : ""
      );
    }
  }, [guest, mode]);

  const fetchApartments = async () => {
    try {
      const data = await getApartments(token);
      setApartments(data);
    } catch (err) {
      console.error("Error al obtener apartamentos:", err);
    }
  };

  const handleSubmit = async () => {
    // Prevenir múltiples envíos
    if (loading) {
      return;
    }

    // Validar token
    if (!token) {
      Alert.alert("Error de autenticación", "No se encontró el token de autenticación. Por favor, inicia sesión nuevamente.");
      return;
    }

    // Validar campos obligatorios individualmente
    if (!name || name.trim() === "") {
      Alert.alert("Campo requerido", "Debes ingresar el nombre completo del huésped.");
      return;
    }

    if (!email || email.trim() === "") {
      Alert.alert("Campo requerido", "Debes ingresar el email del huésped.");
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert("Error de formato", "El email ingresado no es válido. Ejemplo: email@ejemplo.com");
      return;
    }

    if (!cedula || cedula.trim() === "") {
      Alert.alert("Campo requerido", "Debes ingresar la cédula o identificación del huésped.");
      return;
    }

    if (!selectedApartment) {
      Alert.alert("Campo requerido", "Debes seleccionar un apartamento.");
      return;
    }

    // Validar número de huéspedes
    const numGuests = parseInt(numberOfGuests, 10);
    if (isNaN(numGuests) || numGuests < 1) {
      Alert.alert("Error de validación", "El número de huéspedes debe ser al menos 1.");
      return;
    }

    // Validar formato de fechas si están presentes
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (checkInDate && checkInDate.trim() !== "" && !dateRegex.test(checkInDate)) {
      Alert.alert("Error de formato", "La fecha de check-in debe tener el formato YYYY-MM-DD (ejemplo: 2024-01-15).");
      return;
    }

    if (checkOutDate && checkOutDate.trim() !== "" && !dateRegex.test(checkOutDate)) {
      Alert.alert("Error de formato", "La fecha de check-out debe tener el formato YYYY-MM-DD (ejemplo: 2024-01-20).");
      return;
    }

    // Validar que check-out sea posterior a check-in si ambas fechas están presentes
    if (checkInDate && checkInDate.trim() !== "" && checkOutDate && checkOutDate.trim() !== "") {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      if (checkOut <= checkIn) {
        Alert.alert("Error de fechas", "La fecha de check-out debe ser posterior a la fecha de check-in.");
        return;
      }
    }

    setLoading(true);

    try {
      const guestData = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        cedula: cedula.trim(),
        numberOfGuests: numGuests,
        apartmentId: selectedApartment,
        checkInDate: checkInDate && checkInDate.trim() !== "" ? checkInDate : null,
        checkOutDate: checkOutDate && checkOutDate.trim() !== "" ? checkOutDate : null,
      };

      console.log("Enviando datos del huésped:", guestData);
      
      const result = await createAirbnbGuest(guestData, token);
      
      console.log("Huésped registrado exitosamente:", result);
      
      Alert.alert("¡Listo!", "Huésped registrado correctamente. Se enviará una notificación automática.");
      
      // Limpiar formulario
      setName("");
      setEmail("");
      setPhone("");
      setCedula("");
      setNumberOfGuests("1");
      setSelectedApartment("");
      setCheckInDate("");
      setCheckOutDate("");
      
      onClose && onClose();
    } catch (err) {
      console.error("Error completo al crear huésped:", err);
      
      // Mejorar el manejo de errores para mostrar mensajes más específicos
      let errorMessage = "No se pudo registrar el huésped.";
      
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
      if (errorMessage.toLowerCase().includes("email") || errorMessage.toLowerCase().includes("correo")) {
        errorMessage = "El email ingresado ya está registrado o no es válido.";
      } else if (errorMessage.toLowerCase().includes("cedula") || errorMessage.toLowerCase().includes("identificación") || errorMessage.toLowerCase().includes("identification")) {
        errorMessage = "La cédula o identificación ingresada ya está registrada.";
      } else if (errorMessage.toLowerCase().includes("apartment") || errorMessage.toLowerCase().includes("apartamento")) {
        errorMessage = "El apartamento seleccionado no es válido o no está disponible.";
      } else if (errorMessage.toLowerCase().includes("unauthorized") || errorMessage.toLowerCase().includes("token")) {
        errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.";
      } else if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("conexión") || errorMessage.toLowerCase().includes("connection")) {
        errorMessage = "Error de conexión. Verifica tu conexión a internet y que el servidor esté funcionando.";
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            <Ionicons name="person-add-outline" size={19} color="#2586b8" /> Registrar huésped
            Airbnb
          </Text>
          <ScrollView style={{ width: "100%" }} keyboardShouldPersistTaps="handled">
            <Text style={styles.inputLabel}>Nombre completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre del huésped"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.inputLabel}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="email@ejemplo.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Cédula/Identificación *</Text>
            <TextInput
              style={styles.input}
              placeholder="Número de identificación"
              value={cedula}
              onChangeText={setCedula}
              keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>Número de huéspedes *</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              value={numberOfGuests}
              onChangeText={setNumberOfGuests}
              keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>Teléfono</Text>
            <TextInput
              style={styles.input}
              placeholder="Número de contacto"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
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
                    label={`Torre ${apt.tower} #${apt.number}`}
                    value={apt.id}
                  />
                ))}
              </Picker>
            </View>

            <Text style={styles.inputLabel}>Fecha de check-in (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-15"
              value={checkInDate}
              onChangeText={setCheckInDate}
            />

            <Text style={styles.inputLabel}>Fecha de check-out (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-20"
              value={checkOutDate}
              onChangeText={setCheckOutDate}
            />

            <TouchableOpacity 
              style={[styles.formButton, loading && { opacity: 0.6 }]} 
              onPress={handleSubmit}
              disabled={loading}
            >
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={styles.formButtonText}>
                {loading ? "Registrando..." : "Registrar"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}




