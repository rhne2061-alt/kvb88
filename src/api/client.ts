import type {
  DrawRequest,
  DrawResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  GetConfigResponse,
  UpdateStockRequest,
  UpdateStockResponse,
} from "./contracts";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem("kvb_admin_token");
  } catch {
    return null;
  }
};

const setAuthToken = (token: string): void => {
  try {
    localStorage.setItem("kvb_admin_token", token);
  } catch {
    // ignore
  }
};

export const apiClient = {
  async draw(request: DrawRequest): Promise<DrawResponse> {
    const response = await fetch(`${API_BASE_URL}/draw`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
    return response.json();
  },

  async getConfig(): Promise<GetConfigResponse> {
    const response = await fetch(`${API_BASE_URL}/config`, {
      method: "GET",
    });
    return response.json();
  },

  async adminLogin(request: AdminLoginRequest): Promise<AdminLoginResponse> {
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
    const result = await response.json();
    if (result.success && result.token) {
      setAuthToken(result.token);
    }
    return result;
  },

  async adminLogout(): Promise<void> {
    localStorage.removeItem("kvb_admin_token");
  },

  async updateStock(request: UpdateStockRequest): Promise<UpdateStockResponse> {
    const token = getAuthToken();
    if (!token) {
      return { success: false, message: "Unauthorized" };
    }

    const response = await fetch(`${API_BASE_URL}/admin/stock`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(request),
    });
    return response.json();
  },

  async getDrawHistory(): Promise<{ success: boolean; draws?: any[] }> {
    const token = getAuthToken();
    if (!token) {
      return { success: false };
    }

    const response = await fetch(`${API_BASE_URL}/admin/draws`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.json();
  },
};
