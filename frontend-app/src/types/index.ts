/**
 * Types Index - Re-export all types from modular files
 * 
 * Usage:
 *   import { User, Project, Customer } from '@/types';
 *   import type { ProjectStatus, TechnicianShift } from '@/types';
 */

// Common API types
export * from './api.types';

// Auth types
export * from './auth.types';

// Customer types
export * from './customer.types';

// Technician types
export * from './technician.types';

// Project types
export * from './project.types';
