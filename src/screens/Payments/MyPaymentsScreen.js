import React, { useEffect, useState, useContext } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, TouchableOpacity } from "react-native";
import { getMyPayments, registerPaymentAsPaid } from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import PaymentCard from "./CardPayment";
import styles from "./PaymentStyles";
import BackButton from "../../components/BackButton";

export default function MyPaymentsScreen() {
  const { token, user } = useContext(AuthContext);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, pending, paid, late

  useEffect(() => {
    fetchPayments();
  }, [token, user]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const allPayments = await getMyPayments(token);
      // Filtrar pagos del usuario autenticado
      // El backend puede devolver pagos con userId o user.id
      const myPayments = allPayments.filter((payment) => {
        return (
          payment.userId === user?.id ||
          payment.user?.id === user?.id ||
          payment.userId === user?._id ||
          payment.user?._id === user?._id
        );
      });
      setPayments(myPayments);
    } catch (err) {
      // Si el error es 404, significa que la ruta no existe en el backend
      if (err.statusCode === 404 || err.error?.includes("no encontrada")) {
        Alert.alert(
          "Funcionalidad no disponible",
          "El backend no tiene configurada la ruta para obtener tus pagos. Por favor, contacta al administrador."
        );
      } else {
        Alert.alert("Error", err.error || "No se pudieron obtener tus pagos.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (paymentId) => {
    try {
      await registerPaymentAsPaid(paymentId, token);
      Alert.alert("¡Listo!", "Pago registrado como realizado.");
      fetchPayments();
    } catch (err) {
      const msg =
        err?.error || err?.response?.data?.error || err?.message || "Error al registrar pago.";
      Alert.alert("Error", msg);
    }
  };

  const filteredPayments = payments.filter((payment) => {
    if (filter === "all") return true;
    return payment.status === filter;
  });

  // Calcular totales
  const totalPending = payments.filter((p) => p.status === "pending" || p.status === "late").reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalPaid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <View style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Mis Pagos</Text>

      {/* Resumen */}
      <View
        style={{
          flexDirection: "row",
          marginBottom: 15,
          justifyContent: "space-around",
        }}
      >
        <View
          style={{
            backgroundColor: "#fff",
            padding: 12,
            borderRadius: 10,
            alignItems: "center",
            flex: 1,
            marginRight: 8,
          }}
        >
          <Text style={{ color: "#8e92a1", fontSize: 12 }}>Pendiente</Text>
          <Text style={{ color: "#eac73f", fontWeight: "bold", fontSize: 16 }}>
            ${totalPending.toLocaleString()}
          </Text>
        </View>
        <View
          style={{
            backgroundColor: "#fff",
            padding: 12,
            borderRadius: 10,
            alignItems: "center",
            flex: 1,
            marginLeft: 8,
          }}
        >
          <Text style={{ color: "#8e92a1", fontSize: 12 }}>Pagado</Text>
          <Text style={{ color: "#39c079", fontWeight: "bold", fontSize: 16 }}>
            ${totalPaid.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Filtros */}
      <View style={{ flexDirection: "row", marginBottom: 15, flexWrap: "wrap" }}>
        {[
          { key: "all", label: "Todos" },
          { key: "pending", label: "Pendiente" },
          { key: "paid", label: "Pagado" },
          { key: "late", label: "Mora" },
        ].map((status) => (
          <TouchableOpacity
            key={status.key}
            style={{
              backgroundColor: filter === status.key ? "#2586b8" : "#e4ebf7",
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 8,
              marginRight: 8,
              marginBottom: 8,
            }}
            onPress={() => setFilter(status.key)}
          >
            <Text
              style={{
                color: filter === status.key ? "#fff" : "#004272",
                fontWeight: "bold",
                fontSize: 13,
              }}
            >
              {status.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#004272" />
      ) : (
        <FlatList
          data={filteredPayments}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {filter === "all"
                ? "No tienes pagos registrados."
                : `No tienes pagos ${filter === "pending" ? "pendientes" : filter === "paid" ? "pagados" : "en mora"}.`}
            </Text>
          }
          renderItem={({ item }) => <PaymentCard payment={item} onPay={handlePay} />}
        />
      )}
    </View>
  );
}

