import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Linking, Text, View } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { login } from "../../services/api";
import LoginForm from "./LoginForm";
import styles from "./LoginStyles";

export default function LoginScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const { setToken, setUser } = React.useContext(AuthContext); // <--- Agregado setUser

  const handleLogin = async (email, password) => {
    if (!email || !password) {
      Alert.alert("Error", "Por favor ingresa tu correo y contraseña");
      return;
    }
    try {
      setLoading(true);
      const data = await login(email, password);

      setToken(data.token);
      setUser(data.user); // <--- ESTO ES LO CRÍTICO: guardar el usuario completo

      const { user } = data;
      // Normalizar el rol: convertir a minúsculas y eliminar espacios
      const role = user.role ? user.role.toString().toLowerCase().trim() : "";
      
      // Debug: ver qué rol está recibiendo
      console.log("Rol recibido del backend:", user.role);
      console.log("Rol normalizado:", role);
      
      let mensaje = "";

      switch (role) {
        case "admin":
        case "administrador":
          mensaje = `👨‍💼 Bienvenido, ${user.name}\nIngresaste como Administrador.\nGestiona el conjunto, los apartamentos y recibe notificaciones importantes.`;
          break;
        case "owner":
        case "propietario":
          mensaje = `🏠 ¡Bienvenido, ${user.name}!\nPropietario activo del conjunto.\nPuedes monitorear y administrar tu(s) apartamento(s) fácilmente.`;
          break;
        case "tenant":
        case "arrendatario":
          mensaje = `🧑‍💼 Hola ${user.name}, bienvenido(a) como Arrendatario.\nAquí podrás consultar tus pagos, reportar mantenimientos y acceder a tus notificaciones.`;
          break;
        case "airbnb_guest":
        case "airbnbguest":
        case "huesped":
        case "huésped":
        case "huesped_airbnb":
        case "huésped_airbnb":
          mensaje = `🌎 ¡Bienvenido(a) ${user.name}!\nDisfruta tu experiencia como huésped.\nAccede a información de tu estadía y servicios del conjunto.`;
          break;
        default:
          mensaje = `Hola ${user.name}, tu rol no está reconocido.\nPor favor contacta a soporte.`;
          console.error("Rol no reconocido:", user.role);
      }

      Alert.alert("¡Acceso exitoso!", mensaje);

      setTimeout(() => {
        switch (role) {
          case "admin":
          case "administrador":
            navigation.replace("AdminDrawer");
            break;
          case "owner":
          case "propietario":
            navigation.replace("OwnerDrawer");
            break;
          case "tenant":
          case "arrendatario":
            navigation.replace("TenantDrawer");
            break;
          case "airbnb_guest":
          case "airbnbguest":
          case "huesped":
          case "huésped":
          case "huesped_airbnb":
          case "huésped_airbnb":
            navigation.replace("AirbnbDrawer");
            break;
          default:
            Alert.alert("Error", "Rol no reconocido");
        }
      }, 400);
    } catch (err) {
      console.error("Error:", err);
      Alert.alert("Error", err.error || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    Linking.openURL("https://tusitio-de-registro.com");
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="business" size={60} color="#004272" />
      </View>
      <Text style={styles.title}>Ingreso</Text>
      <Text style={styles.subtitle}>Conjunto Residencial</Text>
      <LoginForm
        onLogin={handleLogin}
        loading={loading}
        onRegister={handleRegister}
      />
      {loading && (
        <ActivityIndicator
          size="large"
          color="#004272"
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );
}
