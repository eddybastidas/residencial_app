import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { MotiView } from 'moti';

export default function AnimatedButton({ children, onPress, style, disabled = false, ...props }) {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <MotiView
      animate={{
        scale: isPressed ? 0.95 : 1,
      }}
      transition={{
        type: 'timing',
        duration: 100,
      }}
    >
      <TouchableOpacity
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={1}
        style={[styles.button, style, disabled && styles.disabled]}
        {...props}
      >
        {children}
      </TouchableOpacity>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  button: {
    // Estilos base se pueden agregar aquí si es necesario
  },
  disabled: {
    opacity: 0.6,
  },
});


