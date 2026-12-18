import { create } from "zustand";

interface StoreState {
  sidebarOpen: boolean;
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  isAdminAuthenticated: boolean;
  isEmailAuthenticated: boolean;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCartCount: (count: number) => void;
  setWishlistCount: (count: number) => void;
  setSearchQuery: (query: string) => void;
  setAdminAuthenticated: (val: boolean) => void;
  setEmailAuthenticated: (val: boolean) => void;
}

export const useStore = create<StoreState>((set) => ({
  sidebarOpen: false,
  cartCount: 0,
  wishlistCount: 0,
  searchQuery: "",
  isAdminAuthenticated: false,
  isEmailAuthenticated:
    typeof window !== "undefined" && !!localStorage.getItem("emailAuthToken"),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCartCount: (count) => set({ cartCount: count }),
  setWishlistCount: (count) => set({ wishlistCount: count }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setAdminAuthenticated: (val) => set({ isAdminAuthenticated: val }),
  setEmailAuthenticated: (val) => set({ isEmailAuthenticated: val }),
}));
