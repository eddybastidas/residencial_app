import { Ionicons } from "@expo/vector-icons";
import React, { useContext, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { getMyStays } from "../../services/api";
import BackButton from "../../components/BackButton";
import AnimatedButton from "../../components/AnimatedButton";
import StayRegistrationForm from "./StayRegistrationForm";
import styles from "./AirbnbStyles";

export default function MyStayInfoScreen() {
  const { token, user } = useContext(AuthContext);
  const [guestInfo, setGuestInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  useEffect(() => {
    fetchMyStayInfo();
  }, [token, user]);

  const fetchMyStayInfo = async () => {
    setLoading(true);
    try {
      console.log("🔄 [MyStayInfoScreen] Iniciando obtención de estadía...");
      console.log("🔄 [MyStayInfoScreen] Token presente:", !!token);
      
      const stay = await getMyStays(token);
      
      console.log("✅ [MyStayInfoScreen] Estadía obtenida:", stay ? "Sí" : "No");
      
      if (stay) {
        console.log("✅ [MyStayInfoScreen] Datos de la estadía:", JSON.stringify(stay, null, 2));
        setGuestInfo(stay);
      } else {
        console.log("ℹ️ [MyStayInfoScreen] No hay estadía registrada");
        setGuestInfo(null);
      }
    } catch (err) {
      console.error("❌ [MyStayInfoScreen] Error al obtener información de estadía:", err);
      console.error("❌ [MyStayInfoScreen] Detalles del error:", JSON.stringify(err, null, 2));
      setGuestInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No especificada";
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "checked_in":
        return "#39c079";
      case "checked_out":
        return "#8e92a1";
      case "pending":
        return "#eac73f";
      default:
        return "#8e92a1";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "checked_in":
        return "Check-in realizado";
      case "checked_out":
        return "Check-out realizado";
      case "pending":
        return "Pendiente de check-in";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <BackButton />
        <ActivityIndicator size="large" color="#e6c863" />
      </View>
    );
  }

  if (!guestInfo) {
    return (
      <ScrollView style={styles.container}>
        <BackButton />
        <Text style={styles.title}>Mi Estadía</Text>
        
        <View style={styles.emptyStateContainer}>
          <View style={styles.emptyStateIconContainer}>
            <Ionicons name="calendar-outline" size={64} color="#e6c863" />
          </View>
          
          <Text style={styles.emptyStateTitle}>
            No hay estadía registrada
          </Text>
          
          <Text style={styles.emptyStateDescription}>
            No encontramos información de una estadía activa asociada a tu cuenta. Esto puede deberse a que:
          </Text>
          
          <View style={styles.emptyStateReasons}>
            <View style={styles.reasonItem}>
              <Ionicons name="checkmark-circle" size={20} color="#39c079" />
              <Text style={styles.reasonText}>
                Tu reserva aún no ha sido registrada en el sistema
              </Text>
            </View>
            <View style={styles.reasonItem}>
              <Ionicons name="checkmark-circle" size={20} color="#39c079" />
              <Text style={styles.reasonText}>
                Tu estadía ya finalizó
              </Text>
            </View>
            <View style={styles.reasonItem}>
              <Ionicons name="checkmark-circle" size={20} color="#39c079" />
              <Text style={styles.reasonText}>
                Hay un desajuste en los datos de tu cuenta
              </Text>
            </View>
          </View>
          
          <View style={styles.emptyStateActionCard}>
            <Ionicons name="help-circle" size={24} color="#2586b8" />
            <Text style={styles.emptyStateActionTitle}>
              ¿Crees que es un error?
            </Text>
            <Text style={styles.emptyStateActionText}>
              Si esperabas ver información de tu estadía, por favor contacta a tu anfitrión o al administrador del conjunto residencial para que puedan verificar y registrar tu reserva correctamente.
            </Text>
          </View>
          
          <View style={styles.emptyStateContactCard}>
            <Ionicons name="mail-outline" size={24} color="#004272" />
            <Text style={styles.emptyStateContactText}>
              También puedes comunicarte con soporte usando el email registrado en tu cuenta.
            </Text>
          </View>

          {/* Botón para registrar estadía */}
          <AnimatedButton
            style={styles.registerStayButton}
            onPress={() => {
              console.log("Botón 'Registrar Mi Estadía' presionado");
              setShowRegistrationForm(true);
            }}
          >
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={styles.registerStayButtonText}>
              Registrar Mi Estadía
            </Text>
          </AnimatedButton>
        </View>

        {/* Formulario de registro de estadía */}
        <StayRegistrationForm
          visible={showRegistrationForm}
          onClose={() => {
            console.log("Cerrando formulario de registro");
            setShowRegistrationForm(false);
          }}
          onSuccess={(newStay) => {
            console.log("Estadía registrada, actualizando pantalla...", newStay);
            // Actualizar la información después de registrar
            fetchMyStayInfo();
            setShowRegistrationForm(false);
          }}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Mi Estadía</Text>

      {/* Tarjeta de información principal */}
      <View style={[styles.card, { marginBottom: 20 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
          <Ionicons name="person-circle" size={40} color="#e6c863" />
          <View style={{ marginLeft: 15, flex: 1 }}>
            <Text style={[styles.cardTitle, { fontSize: 20 }]}>
              {guestInfo.name || guestInfo.guestName || "Huésped"}
            </Text>
            <Text style={styles.cardDesc}>{guestInfo.email || guestInfo.guestEmail}</Text>
          </View>
        </View>

        {/* Estado */}
        <View
          style={{
            backgroundColor: getStatusColor(guestInfo.status),
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 8,
            alignSelf: "flex-start",
            marginBottom: 15,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 14 }}>
            {getStatusLabel(guestInfo.status)}
          </Text>
        </View>
      </View>

      {/* Información del apartamento */}
      {guestInfo.apartment && (
        <View style={[styles.card, { marginBottom: 20 }]}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
            <Ionicons name="home" size={24} color="#e6c863" />
            <Text style={[styles.cardTitle, { marginLeft: 10 }]}>Apartamento</Text>
          </View>
          <Text style={styles.cardMeta}>
            Torre {guestInfo.apartment.tower}, Apartamento #{guestInfo.apartment.number}
          </Text>
          {guestInfo.apartment.floor && (
            <Text style={styles.cardMeta}>Piso: {guestInfo.apartment.floor}</Text>
          )}
          {guestInfo.apartment.type && (
            <Text style={styles.cardMeta}>Tipo: {guestInfo.apartment.type}</Text>
          )}
        </View>
      )}

      {/* Fechas de estadía */}
      <View style={[styles.card, { marginBottom: 20 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
          <Ionicons name="calendar" size={24} color="#e6c863" />
          <Text style={[styles.cardTitle, { marginLeft: 10 }]}>Fechas de Estadía</Text>
        </View>
        <View style={{ marginTop: 10 }}>
          <View style={{ marginBottom: 10 }}>
            <Text style={[styles.cardMeta, { fontWeight: "bold" }]}>Check-in:</Text>
            <Text style={styles.cardMeta}>{formatDate(guestInfo.checkInDate)}</Text>
          </View>
          <View>
            <Text style={[styles.cardMeta, { fontWeight: "bold" }]}>Check-out:</Text>
            <Text style={styles.cardMeta}>{formatDate(guestInfo.checkOutDate)}</Text>
          </View>
        </View>
      </View>

      {/* Información adicional */}
      <View style={styles.card}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
          <Ionicons name="information-circle" size={24} color="#e6c863" />
          <Text style={[styles.cardTitle, { marginLeft: 10 }]}>Detalles de la Estadía</Text>
        </View>
        {guestInfo.numberOfGuests || guestInfo.guestCount ? (
          <View style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
              <Ionicons name="people-outline" size={18} color="#2586b8" />
              <Text style={[styles.cardMeta, { fontWeight: "bold", marginLeft: 6 }]}>
                Número de huéspedes:
              </Text>
            </View>
            <Text style={[styles.cardMeta, { marginLeft: 24 }]}>
              {guestInfo.numberOfGuests || guestInfo.guestCount} {guestInfo.numberOfGuests === 1 || guestInfo.guestCount === 1 ? "huésped" : "huéspedes"}
            </Text>
          </View>
        ) : null}
        {guestInfo.cedula || guestInfo.identification ? (
          <View style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
              <Ionicons name="card-outline" size={18} color="#2586b8" />
              <Text style={[styles.cardMeta, { fontWeight: "bold", marginLeft: 6 }]}>
                Documento de identidad:
              </Text>
            </View>
            <Text style={[styles.cardMeta, { marginLeft: 24 }]}>
              {guestInfo.cedula || guestInfo.identification}
            </Text>
          </View>
        ) : null}
        {guestInfo.phone && (
          <View style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
              <Ionicons name="call-outline" size={18} color="#2586b8" />
              <Text style={[styles.cardMeta, { fontWeight: "bold", marginLeft: 6 }]}>
                Teléfono de contacto:
              </Text>
            </View>
            <Text style={[styles.cardMeta, { marginLeft: 24 }]}>{guestInfo.phone}</Text>
          </View>
        )}
      </View>

      {/* Indicaciones importantes */}
      <View style={[styles.card, { backgroundColor: "#f8f9fa", borderLeftWidth: 4, borderLeftColor: "#e6c863" }]}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
          <Ionicons name="alert-circle" size={24} color="#e6c863" />
          <Text style={[styles.cardTitle, { marginLeft: 10 }]}>Indicaciones Importantes</Text>
        </View>
        <View style={{ marginTop: 8 }}>
          <View style={{ marginBottom: 10 }}>
            <Text style={[styles.cardMeta, { fontWeight: "bold", color: "#004272" }]}>
              📋 Documento en portería:
            </Text>
            <Text style={[styles.cardMeta, { marginTop: 4, marginLeft: 8 }]}>
              Asegúrate de tener tu documento de identidad disponible al momento del check-in en la portería del conjunto.
            </Text>
          </View>
          <View style={{ marginBottom: 10 }}>
            <Text style={[styles.cardMeta, { fontWeight: "bold", color: "#004272" }]}>
              🏠 Normas del conjunto:
            </Text>
            <Text style={[styles.cardMeta, { marginTop: 4, marginLeft: 8 }]}>
              Respeta las normas de convivencia, horarios de silencio y áreas comunes del conjunto residencial.
            </Text>
          </View>
          <View>
            <Text style={[styles.cardMeta, { fontWeight: "bold", color: "#004272" }]}>
              🔑 Accesos:
            </Text>
            <Text style={[styles.cardMeta, { marginTop: 4, marginLeft: 8 }]}>
              Consulta con tu anfitrión sobre los códigos de acceso, llaves o tarjetas necesarias para ingresar al apartamento y al conjunto.
            </Text>
          </View>
        </View>
      </View>

      {/* Información de contacto del anfitrión */}
      {guestInfo.hostName || guestInfo.hostEmail || guestInfo.hostPhone ? (
        <View style={[styles.card, { backgroundColor: "#e8f4f8" }]}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
            <Ionicons name="person-outline" size={24} color="#2586b8" />
            <Text style={[styles.cardTitle, { marginLeft: 10 }]}>Contacto del Anfitrión</Text>
          </View>
          {guestInfo.hostName && (
            <View style={{ marginBottom: 8 }}>
              <Text style={[styles.cardMeta, { fontWeight: "bold" }]}>Nombre:</Text>
              <Text style={styles.cardMeta}>{guestInfo.hostName}</Text>
            </View>
          )}
          {guestInfo.hostEmail && (
            <View style={{ marginBottom: 8 }}>
              <Text style={[styles.cardMeta, { fontWeight: "bold" }]}>Email:</Text>
              <Text style={styles.cardMeta}>{guestInfo.hostEmail}</Text>
            </View>
          )}
          {guestInfo.hostPhone && (
            <View>
              <Text style={[styles.cardMeta, { fontWeight: "bold" }]}>Teléfono:</Text>
              <Text style={styles.cardMeta}>{guestInfo.hostPhone}</Text>
            </View>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

