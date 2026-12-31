import { createDemoApi } from "./demo-api";

/** Address of the real server, for example http://localhost:5000/api. Without it the app runs as a demo. */
const SERVER = import.meta.env.VITE_API_URL as string | undefined;
export const DEMO = !SERVER;

const demoApi = DEMO ? createDemoApi() : null;

/** Sends a request to the real server, or to the in-browser demo. */
export const request = async (path: string, options: RequestInit = {}) => {
  if (demoApi) return demoApi(path, options);
  const token = localStorage.getItem("auth_token");
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(`${SERVER}${path}`, { ...options, headers });
};

const handleResponse = async (res: Response, defaultMessage: string) => {
  if (!res.ok) {
    let errorMsg = defaultMessage;
    try {
      const errBody = await res.json();
      if (errBody.error) errorMsg = errBody.error;
    } catch (e) {}
    throw new Error(errorMsg);
  }
  return res.json();
};

export async function fetchDashboardStats() {
  return handleResponse(await request(`/dashboard/stats`), "Failed to fetch stats");
}

export async function fetchAssets() {
  return handleResponse(await request(`/assets`), "Failed to fetch assets");
}

export async function fetchAsset(id: string) {
  return handleResponse(await request(`/assets/${id}`), "Failed to fetch asset");
}

export async function createAsset(data: any) {
  return handleResponse(
    await request(`/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to create asset",
  );
}

export async function updateAsset(id: string, data: any) {
  return handleResponse(
    await request(`/assets/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to update asset",
  );
}

export async function fetchUsers() {
  return handleResponse(await request(`/users`), "Failed to fetch users");
}

export async function fetchUser(id: string) {
  return handleResponse(await request(`/users/${id}`), "Failed to fetch user");
}

export async function createUser(data: any) {
  return handleResponse(
    await request(`/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to create user",
  );
}

export async function updateUser(id: string, data: any) {
  return handleResponse(
    await request(`/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to update user",
  );
}

export async function fetchHistory() {
  return handleResponse(await request(`/assignments/history`), "Failed to fetch history");
}

export async function assignAsset(data: { assetId: string; userId: string; remarks?: string }) {
  return handleResponse(
    await request(`/assignments/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to assign asset",
  );
}

export async function returnAsset(data: { assetId: string; remarks?: string }) {
  return handleResponse(
    await request(`/assignments/return`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to return asset",
  );
}

export async function fetchWithdrawnReports() {
  return handleResponse(await request(`/withdrawals/reports`), "Failed to fetch withdrawn reports");
}

export async function createWithdrawnReport(data: any) {
  return handleResponse(
    await request(`/withdrawals/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to create withdrawn report",
  );
}

// Master Tables fetchers
export async function fetchDepartments() {
  const res = await request(`/masters/departments`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.map((d: any) => d.department_name);
}

export async function fetchLocations() {
  const res = await request(`/masters/locations`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.map((d: any) => d.location_name);
}

export async function fetchAssetTypes() {
  const res = await request(`/masters/asset-types`);
  if (!res.ok) return [];
  return res.json();
}

export async function createAssetType(data: { name: string; schema: any }) {
  return handleResponse(
    await request(`/masters/asset-types`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    "Failed to create asset type",
  );
}

export async function deleteAssetType(id: number | string) {
  return handleResponse(
    await request(`/masters/asset-types/${id}`, {
      method: "DELETE",
    }),
    "Failed to delete asset type",
  );
}

// Vendor Endpoints
export async function fetchVendors() {
  const res = await request(`/vendors`);
  if (!res.ok) throw new Error("Failed to fetch vendors");
  return res.json();
}

export async function fetchVendor(id: string) {
  const res = await request(`/vendors/${id}`);
  if (!res.ok) throw new Error("Failed to fetch vendor");
  return res.json();
}

export async function fetchVendorAssets(id: string) {
  const res = await request(`/vendors/${id}/assets`);
  if (!res.ok) throw new Error("Failed to fetch vendor assets");
  return res.json();
}
