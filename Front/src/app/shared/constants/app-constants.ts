export const APP_CONSTANTS = {
  // Configuración de paginación
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [5, 10, 25, 50, 100],
    MAX_PAGE_SIZE: 100
  },

  // Configuración de validaciones
  VALIDATION: {
    DNI: {
      MIN_LENGTH: 7,
      MAX_LENGTH: 8
    },
    PHONE: {
      MIN_LENGTH: 10,
      MAX_LENGTH: 15
    },
    PASSWORD: {
      MIN_LENGTH: 6,
      MAX_LENGTH: 50
    },
    NAME: {
      MIN_LENGTH: 2,
      MAX_LENGTH: 50
    },
    EMAIL: {
      MAX_LENGTH: 100
    },
    ADDRESS: {
      MAX_LENGTH: 200
    },
    DESCRIPTION: {
      MAX_LENGTH: 500
    }
  },

  // Configuración de archivos
  FILES: {
    MAX_SIZE_MB: 5,
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.gif', '.pdf']
  },

  // Configuración de fechas
  DATES: {
    FORMAT: 'dd/MM/yyyy',
    FORMAT_WITH_TIME: 'dd/MM/yyyy HH:mm',
    MIN_YEAR: 1900,
    MAX_YEAR: new Date().getFullYear() + 10
  },

  // Estados de órdenes
  ORDER_STATES: {
    PENDIENTE: 1,
    EN_PROCESO: 2,
    COMPLETADA: 3,
    CANCELADA: 4,
    ENTREGADA: 5
  },

  // Tipos de orden
  ORDER_TYPES: {
    CELULAR: 1,
    PC: 2
  },

  // Configuración de notificaciones
  NOTIFICATIONS: {
    SUCCESS_DURATION: 5000,
    ERROR_DURATION: 8000,
    WARNING_DURATION: 6000,
    INFO_DURATION: 5000
  },

  // Configuración de loading
  LOADING: {
    MIN_DURATION: 500, // Duración mínima para evitar parpadeos
    TIMEOUT: 30000 // Timeout para operaciones
  },

  // Patrones de validación
  PATTERNS: {
    DNI: /^\d{7,8}$/,
    PHONE: /^[\d\s\-\+\(\)]{10,15}$/,
    EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    ONLY_NUMBERS: /^\d+$/,
    ONLY_LETTERS: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
    ALPHANUMERIC: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/
  },

  // Mensajes de error comunes
  ERROR_MESSAGES: {
    REQUIRED: 'Este campo es requerido',
    INVALID_EMAIL: 'Ingrese un email válido',
    INVALID_DNI: 'Ingrese un DNI válido (7-8 dígitos)',
    INVALID_PHONE: 'Ingrese un teléfono válido',
    MIN_LENGTH: (min: number) => `Mínimo ${min} caracteres`,
    MAX_LENGTH: (max: number) => `Máximo ${max} caracteres`,
    INVALID_FORMAT: 'Formato inválido',
    CONNECTION_ERROR: 'Error de conexión. Verifique su internet',
    UNAUTHORIZED: 'No tiene permisos para realizar esta acción',
    NOT_FOUND: 'El recurso solicitado no fue encontrado',
    SERVER_ERROR: 'Error interno del servidor'
  },

  // URLs de la API
  API_ENDPOINTS: {
    CLIENTES: '/api/Clientes',
    ORDENES: '/api/OrdenDeReparacion',
    AUTH: '/api/Auth',
    REPORTS: '/api/Reports'
  },

  // Configuración de localStorage
  STORAGE_KEYS: {
    USER_PREFERENCES: 'user_preferences',
    THEME: 'app_theme',
    LANGUAGE: 'app_language',
    LAST_ROUTE: 'last_route'
  }
};

// Funciones de utilidad
export const APP_UTILS = {
  /**
   * Formatea un DNI agregando puntos
   */
  formatDNI: (dni: string): string => {
    if (!dni) return '';
    const cleanDNI = dni.replace(/\D/g, '');
    return cleanDNI.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  },

  /**
   * Formatea un teléfono
   */
  formatPhone: (phone: string): string => {
    if (!phone) return '';
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length === 10) {
      return `(${cleanPhone.slice(0, 3)}) ${cleanPhone.slice(3, 6)}-${cleanPhone.slice(6)}`;
    }
    return phone;
  },

  /**
   * Formatea un precio
   */
  formatPrice: (price: number): string => {
    if (price === null || price === undefined) return '';
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(price);
  },

  /**
   * Obtiene el nombre del estado de una orden
   */
  getOrderStateName: (stateId: number): string => {
    const states: { [key: number]: string } = {
      1: 'Pendiente',
      2: 'En Proceso',
      3: 'Completada',
      4: 'Cancelada',
      5: 'Entregada'
    };
    return states[stateId] || 'Desconocido';
  },

  /**
   * Obtiene el nombre del tipo de orden
   */
  getOrderTypeName: (typeId: number): string => {
    const types: { [key: number]: string } = {
      1: 'Celular',
      2: 'PC'
    };
    return types[typeId] || 'Desconocido';
  }
};