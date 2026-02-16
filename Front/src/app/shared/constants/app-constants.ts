export const APP_CONSTANTS = {
  // Configuración de paginación
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [10, 20, 50],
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

  // Estados de órdenes - ÚNICA FUENTE DE VERDAD
  // Estos valores deben coincidir EXACTAMENTE con Back/Core/Enums/EstadoOrden.cs
  ORDER_STATES: {
    EN_REPARACION: {
      id: 0,
      name: 'En reparación',
      cssClass: 'status-in-repair',
      icon: 'fas fa-tools'
    },
    EN_ESPERA_DE_REPUESTO: {
      id: 1,
      name: 'En espera de repuesto',
      cssClass: 'status-waiting-parts',
      icon: 'fas fa-clock'
    },
    ARREGLADO: {
      id: 2,
      name: 'Arreglado',
      cssClass: 'status-fixed',
      icon: 'fas fa-check-circle'
    },
    SIN_SOLUCION: {
      id: 3,
      name: 'Sin solución',
      cssClass: 'status-no-solution',
      icon: 'fas fa-times-circle'
    },
    ENTREGADO: {
      id: 4,
      name: 'Entregado',
      cssClass: 'status-delivered',
      icon: 'fas fa-box'
    }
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
/*   formatPhone: (phone: string): string => {
    if (!phone) return '';
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length === 10) {
      return `(${cleanPhone.slice(0, 3)}) ${cleanPhone.slice(3, 6)}-${cleanPhone.slice(6)}`;
    }
    return phone;
  }, */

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
   * Obtiene el nombre del estado de una orden por su ID
   */
  getOrderStateName: (stateId: number): string => {
    const state = Object.values(APP_CONSTANTS.ORDER_STATES).find(s => s.id === stateId);
    return state?.name || 'Desconocido';
  },

  /**
   * Obtiene la clase CSS del estado de una orden por su ID
   */
  getOrderStateClass: (stateId: number): string => {
    const state = Object.values(APP_CONSTANTS.ORDER_STATES).find(s => s.id === stateId);
    return state?.cssClass || 'status-unknown';
  },

  /**
   * Obtiene la clase CSS del estado de una orden por su nombre
   */
  getOrderStateClassByName: (stateName: string): string => {
    const state = Object.values(APP_CONSTANTS.ORDER_STATES).find(
      s => s.name.toLowerCase() === stateName.toLowerCase()
    );
    return state?.cssClass || 'status-unknown';
  },

  /**
   * Obtiene el icono del estado de una orden por su ID
   */
  getOrderStateIcon: (stateId: number): string => {
    const state = Object.values(APP_CONSTANTS.ORDER_STATES).find(s => s.id === stateId);
    return state?.icon || 'fas fa-question-circle';
  },

  /**
   * Obtiene todos los estados disponibles como array
   */
  getAllOrderStates: (): Array<{id: number, name: string, cssClass: string, icon: string}> => {
    return Object.values(APP_CONSTANTS.ORDER_STATES);
  },

  /**
   * Obtiene los estados disponibles para alta de orden
   */
  getOrderStatesForCreate: (): Array<{id: number, name: string, cssClass: string, icon: string}> => {
    return [
      APP_CONSTANTS.ORDER_STATES.EN_REPARACION,
      APP_CONSTANTS.ORDER_STATES.EN_ESPERA_DE_REPUESTO
    ];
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