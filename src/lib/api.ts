const defaultApiBase =
  typeof window !== "undefined"
    ? `http://${window.location.hostname}:8000/api`
    : "http://127.0.0.1:8000/api";

export const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? defaultApiBase;

const ORIGIN = API_BASE.replace(/\/api\/?$/, "");

export function resolveMedia(path?: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) {
    const storageIdx = path.indexOf("/storage/");
    if (storageIdx !== -1) {
      return `${ORIGIN}${path.slice(storageIdx)}`;
    }
    return path;
  }
  return `${ORIGIN}/${path.replace(/^\//, "")}`;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    params?: Record<string, string | number | undefined | null>;
  } = {},
): Promise<T> {
  const url = new URL(API_BASE + path);
  if (options.params) {
    for (const [k, v] of Object.entries(options.params)) {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    }
  }
  const rawMethod = (options.method ?? "GET").toUpperCase();
  const spoofMethod = rawMethod === "PUT" || rawMethod === "PATCH" || rawMethod === "DELETE";
  const fetchMethod = spoofMethod ? "POST" : rawMethod;

  let payload = options.body;
  if (spoofMethod) {
    if (payload === undefined) {
      payload = { _method: rawMethod };
    } else if (payload !== null && typeof payload === "object" && !Array.isArray(payload)) {
      payload = { ...(payload as Record<string, unknown>), _method: rawMethod };
    }
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (spoofMethod) {
    headers["X-HTTP-Method-Override"] = rawMethod;
  }
  if (payload !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url.toString(), {
    method: fetchMethod,
    headers,
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });

  const text = await res.text();
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    if (text) {
      try {
        const err = JSON.parse(text);
        msg = err.message || Object.values(err.errors ?? {})?.flat()?.[0] || msg;
      } catch {
        // ignore parse error
      }
    }
    throw new Error(msg);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function apiUpload<T>(
  path: string,
  formData: FormData,
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: formData,
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = `Upload failed (${res.status})`;
    if (text) {
      try {
        const err = JSON.parse(text);
        msg = err.message || msg;
      } catch {
        // ignore
      }
    }
    throw new Error(msg);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function apiGet<T>(
  path: string,
  params?: Record<string, string | number | undefined | null>,
): Promise<T> {
  return apiRequest<T>(path, { params });
}
