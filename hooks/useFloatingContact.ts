import { useState, useEffect } from 'react';
import { ContactOption } from '@/components/FloatingContactButton';

export interface FloatingContactConfig {
  enabled: boolean;
  position: 'right' | 'left';
  offset: {
    bottom: string;
    right?: string;
    left?: string;
  };
  options: ContactOption[];
}

const defaultConfig: FloatingContactConfig = {
  enabled: true,
  position: 'right',
  offset: { bottom: '2rem', right: '2rem' },
  options: [
    {
      id: 'contacto',
      label: 'Contacto',
      icon: 'mdi:email',
      href: '/contacto'
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: 'mdi:whatsapp',
      href: 'https://wa.me/1234567890'
    },
    {
      id: 'llamada',
      label: 'Llamada',
      icon: 'mdi:phone',
      href: 'tel:+1234567890'
    },
    {
      id: 'asistente',
      label: 'Asistente virtual',
      icon: 'mdi:robot',
      onClick: () => {
        console.log('Abrir asistente virtual');
      }
    }
  ]
};

/**
 * Hook para manejar la configuración del botón flotante de contacto
 * En el futuro se puede conectar a un servicio para obtener la configuración
 */
export const useFloatingContact = () => {
  const [config, setConfig] = useState<FloatingContactConfig>(defaultConfig);
  const [isLoading] = useState(false);

  useEffect(() => {
    // Aquí se puede hacer fetch a un servicio para obtener la configuración
    // Por ahora usar la configuración por defecto
    setConfig(defaultConfig);
  }, []);

  const updateConfig = (newConfig: Partial<FloatingContactConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  return {
    config,
    updateConfig,
    isLoading
  };
};