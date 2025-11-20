import React, { useState, useEffect, useContext } from "react";
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getAllReports, updateReportStatus, resolveReport } from "../../services/api";
import ReportCard from "./ReportCard";
import styles from "./Styles";
import { AuthContext } from "../../context/AuthContext";
import BackButton from "../../components/BackButton";

export default function AdminReportListScreen() {
  const { token } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, pending, in_progress, resolved
  const [selectedReport, setSelectedReport] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await getAllReports(token);
      setReports(data);
    } catch (err) {
      Alert.alert("Error", err.error || "No se pudieron obtener los reportes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [token]);

  const handleUpdateStatus = async (reportId, newStatus) => {
    // Prevenir múltiples actualizaciones
    if (updatingStatus) {
      return;
    }

    // Validar token
    if (!token) {
      Alert.alert("Error de autenticación", "No se encontró el token de autenticación. Por favor, inicia sesión nuevamente.");
      return;
    }

    // Si el estado es el mismo, no hacer nada
    if (selectedReport?.status === newStatus) {
      Alert.alert("Información", "El reporte ya tiene este estado.");
      return;
    }

    setUpdatingStatus(true);

    try {
      console.log("Actualizando estado del reporte:", { reportId, newStatus });
      
      await updateReportStatus(reportId, newStatus, token);
      
      console.log("Estado actualizado exitosamente");
      
      Alert.alert("¡Listo!", "Estado actualizado correctamente.");
      setShowStatusModal(false);
      setSelectedReport(null);
      fetchReports();
    } catch (err) {
      console.error("Error completo al actualizar estado:", err);
      
      let errorMessage = "No se pudo actualizar el estado.";
      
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

      // Mensajes más amigables
      if (errorMessage.toLowerCase().includes("unauthorized") || errorMessage.toLowerCase().includes("token")) {
        errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.";
      } else if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("conexión") || errorMessage.toLowerCase().includes("connection")) {
        errorMessage = "Error de conexión. Verifica tu conexión a internet y que el servidor esté funcionando.";
      } else if (errorMessage.toLowerCase().includes("not found") || errorMessage.toLowerCase().includes("no encontrado")) {
        errorMessage = "El reporte no fue encontrado. Puede que haya sido eliminado.";
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleResolve = async (reportId) => {
    Alert.alert(
      "Resolver reporte",
      "¿Marcar este reporte como resuelto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Resolver",
          onPress: async () => {
            if (!token) {
              Alert.alert("Error de autenticación", "No se encontró el token de autenticación. Por favor, inicia sesión nuevamente.");
              return;
            }

            try {
              console.log("Resolviendo reporte:", reportId);
              
              await resolveReport(reportId, token);
              
              console.log("Reporte resuelto exitosamente");
              
              Alert.alert("¡Listo!", "Reporte marcado como resuelto.");
              fetchReports();
            } catch (err) {
              console.error("Error completo al resolver reporte:", err);
              
              let errorMessage = "No se pudo resolver el reporte.";
              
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

              // Mensajes más amigables
              if (errorMessage.toLowerCase().includes("unauthorized") || errorMessage.toLowerCase().includes("token")) {
                errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.";
              } else if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("conexión") || errorMessage.toLowerCase().includes("connection")) {
                errorMessage = "Error de conexión. Verifica tu conexión a internet y que el servidor esté funcionando.";
              } else if (errorMessage.toLowerCase().includes("not found") || errorMessage.toLowerCase().includes("no encontrado")) {
                errorMessage = "El reporte no fue encontrado. Puede que haya sido eliminado.";
              }

              Alert.alert("Error", errorMessage);
            }
          },
        },
      ]
    );
  };

  const filteredReports = reports.filter((report) => {
    if (filter === "all") return true;
    return report.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#eac73f";
      case "in_progress":
        return "#2586b8";
      case "resolved":
        return "#39c079";
      default:
        return "#8e92a1";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "in_progress":
        return "En Progreso";
      case "resolved":
        return "Resuelto";
      default:
        return status;
    }
  };

  const renderReportItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onLongPress={() => {
        setSelectedReport(item);
        setShowStatusModal(true);
      }}
    >
      <Ionicons
        name="alert-circle-outline"
        size={28}
        color={getStatusColor(item.status)}
        style={styles.cardIcon}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={{ flexDirection: "row", marginTop: 8, alignItems: "center" }}>
          <Text style={[styles.cardMeta, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
          <Text style={[styles.cardMeta, { marginLeft: 12 }]}>
            Prioridad: {item.priority === "low" ? "Baja" : item.priority === "medium" ? "Media" : "Alta"}
          </Text>
        </View>
        {item.user && (
          <Text style={styles.cardMeta}>
            Reportado por: {item.user.name || item.user.email}
          </Text>
        )}
        <Text style={styles.cardMeta}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        {item.status !== "resolved" && (
          <TouchableOpacity
            style={{
              backgroundColor: "#39c079",
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 6,
              marginTop: 8,
              alignSelf: "flex-start",
            }}
            onPress={() => handleResolve(item.id)}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 12 }}>
              Marcar como resuelto
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Todos los Reportes</Text>

      {/* Filtros de estado */}
      <View style={{ flexDirection: "row", marginBottom: 15, flexWrap: "wrap" }}>
        {[
          { key: "all", label: "Todos" },
          { key: "pending", label: "Pendiente" },
          { key: "in_progress", label: "En Progreso" },
          { key: "resolved", label: "Resuelto" },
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
        <ActivityIndicator size="large" color="#2586b8" />
      ) : (
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item.id}
          renderItem={renderReportItem}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay reportes en esta categoría.</Text>}
        />
      )}

      {/* Modal para actualizar estado */}
      <Modal visible={showStatusModal} animationType="fade" transparent>
        <View style={styles.overlay}>
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              <Ionicons name="create-outline" size={18} color="#2586b8" /> Actualizar Estado
            </Text>
            <Text style={{ marginBottom: 15, color: "#5f7796" }}>
              {selectedReport?.title}
            </Text>
            {["pending", "in_progress", "resolved"].map((status) => (
              <TouchableOpacity
                key={status}
                style={{
                  backgroundColor:
                    selectedReport?.status === status ? "#2586b8" : "#e4ebf7",
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 8,
                  marginBottom: 10,
                  width: "100%",
                  opacity: updatingStatus ? 0.6 : 1,
                }}
                onPress={() => handleUpdateStatus(selectedReport?.id, status)}
                disabled={updatingStatus || selectedReport?.status === status}
              >
                <Text
                  style={{
                    color: selectedReport?.status === status ? "#fff" : "#004272",
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  {updatingStatus && selectedReport?.status !== status 
                    ? "Actualizando..." 
                    : getStatusLabel(status)}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowStatusModal(false);
                setSelectedReport(null);
              }}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}




