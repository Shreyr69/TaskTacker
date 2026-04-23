import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Helper function to convert internal role to display text
export function getRoleDisplayText(role: string | undefined): string {
  switch (role) {
    case 'developer':
      return 'User';
    case 'coordinator':
      return 'Coordinator';
    case 'admin':
      return 'Admin';
    default:
      return role || '';
  }
}
