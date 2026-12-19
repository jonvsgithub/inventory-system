const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

// An error that carries the backend's message and field errors
export class ApiError extends Error {
  errors?: Record<string, string>;

  constructor(message: string, errors?: Record<string, string>) {
    super(message);
    this.errors = errors;
  }
}

async function send<T>(path: string, options: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message ?? "Request failed", data.errors);
  return data as T;
}

// For normal JSON requests
export function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  return send<T>(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
}

// For file uploads: we do NOT set Content-Type, the browser sets it for us
export function upload<T>(path: string, body: FormData): Promise<T> {
  return send<T>(path, { method: "POST", body });
}