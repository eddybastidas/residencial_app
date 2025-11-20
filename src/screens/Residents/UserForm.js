import { Ionicons } from "@expo/vector-icons";
import { useContext, useState, useEffect } from "react";
import { Alert, Modal, Text, TextInput, TouchableOpacity, View, ScrollView } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { createUser, updateUser, assignUserRole } from "../../services/api";
import { getApartments } from "../../services/api";
import { Picker } from "@react-native-picker/picker";
import styles from "./UserStyles";

export default function UserForm({ onClose, user, mode = "create" }) {
  const { token } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("tenant");
  const [selectedApartment, setSelectedApartment] = useState("");
  const [apartments, setApartments] = useState([]);

  useEffect(() => {
    fetchApartments();
    if (mode === "edit" && user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setRole(user.role || "tenant");
      setSelectedApartment(user.apartmentId || "");
    }
  }, [user, mode]);

  const fetchApartments = async () => {
    try {
      const data = await getApartments(token);
      setApartments(data);
    } catch (err) {
      console.error("Error al obtener apartamentos:", err);
    }
  };

  const handleSubmit = async () => {
    if (!name || !email) {
      Alert.alert("Campos obligatorios", "Debes completar nombre y email.");
      return;
    }
    if (mode === "create" && !password) {
      Alert.alert("Campos obligatorios", "Debes ingresar una contraseña.");
      return;
    }

    try {
      const userData = {
        name,
        email,
        phone,
        role,
        apartmentId: selectedApartment || null,
      };

      if (mode === "create") {
        userData.password = password;
        await createUser(userData, token);
        Alert.alert("¡Listo!", "Usuario creado correctamente.");
      } else {
        await updateUser(user.id, userData, token);
        // Si cambió el rol, intentar actualizar (el endpoint puede no existir)
        if (user.role !== role) {
          try {
            await assignUserRole(user.id, role, token);
          } catch (roleErr) {
            // Si el endpoint no existe, no es crítico, el rol ya se actualizó en updateUser
            if (roleErr.statusCode !== 404) {
              console.error("Error al cambiar rol:", roleErr);
            }
          }
        }
        Alert.alert("¡Listo!", "Usuario actualizado correctamente.");
      }
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setRole("tenant");
      setSelectedApartment("");
      onClose && onClose();
    } catch (err) {
      Alert.alert("Error", err.error || "No se pudo guardar el usuario.");
    }
  };

  return (
    <Modal visible animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            <Ionicons name="person-add-outline" size={19} color="#2586b8" />{" "}
            {mode === "edit" ? "Editar usuario" : "Crear usuario"}
          </Text>
          <ScrollView style={{ width: "100%" }} keyboardShouldPersistTaps="handled">
            <Text style={styles.inputLabel}>Nombre completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre del usuario"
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
              editable={mode === "create"}
            />

            {mode === "create" && (
              <>
                <Text style={styles.inputLabel}>Contraseña *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contraseña"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </>
            )}

            <Text style={styles.inputLabel}>Teléfono</Text>
            <TextInput
              style={styles.input}
              placeholder="Número de contacto"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Rol *</Text>
            <View style={[styles.input, { marginBottom: 10 }]}>
              <Picker selectedValue={role} onValueChange={setRole} style={{ width: "100%" }}>
                <Picker.Item label="Arrendatario" value="tenant" />
                <Picker.Item label="Propietario" value="owner" />
                <Picker.Item label="Admin" value="admin" />
                <Picker.Item label="Huésped Airbnb" value="airbnb_guest" />
              </Picker>
            </View>

            <Text style={styles.inputLabel}>Apartamento</Text>
            <View style={[styles.input, { marginBottom: 10 }]}>
              <Picker
                selectedValue={selectedApartment}
                onValueChange={setSelectedApartment}
                style={{ width: "100%" }}
              >
                <Picker.Item label="Sin apartamento" value="" />
                {apartments.map((apt) => (
                  <Picker.Item
                    key={apt.id}
                    label={`Torre ${apt.tower} #${apt.number}`}
                    value={apt.id}
                  />
                ))}
              </Picker>
            </View>

            <TouchableOpacity style={styles.formButton} onPress={handleSubmit}>
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={styles.formButtonText}>{mode === "edit" ? "Guardar cambios" : "Crear usuario"}</Text>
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




