import { create } from 'zustand';

interface AppSidebarState {
  isCollapsed: boolean;
  toggle: () => void;
}

export const useAppSidebarStore = create<AppSidebarState>((set) => ({
  isCollapsed: false,
  toggle: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
}));
