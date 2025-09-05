/// <reference types="vite/client" />

// This file helps TypeScript understand the path aliases
declare module '@/hooks' {
  export * from './hooks';
}

declare module '@/services/taskService' {
  export * from './services/taskService';
}

declare module '@/services/userService' {
  export * from './services/userService';
}

declare module '@/types' {
  export * from './types';
}
