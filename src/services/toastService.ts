export interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  description?: string;
  timestamp?: string;
}

export const triggerToast = (
  message: string, 
  type: 'info' | 'success' | 'warning' | 'error' = 'info', 
  description?: string
) => {
  const event = new CustomEvent('app-toast', {
    detail: { message, type, description }
  });
  window.dispatchEvent(event);
};
