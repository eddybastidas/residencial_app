import { StyleSheet } from "react-native";

export default StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.22)",
    justifyContent: "center",
    alignItems: "center",
  },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    width: "90%",
    maxWidth: 400,
    padding: 25,
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 13,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2586b8",
    marginBottom: 18,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d5e0ec",
    borderRadius: 8,
    backgroundColor: "#f7fafd",
    padding: 10,
    width: "100%",
    fontSize: 15,
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#004272",
    marginBottom: 6,
    marginTop: 6,
  },
  formButton: {
    backgroundColor: "#2586b8",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 15,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    width: "100%",
  },
  formButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 6,
  },
  cancelButton: {
    marginTop: 13,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#999",
    fontWeight: "600",
  },
});









