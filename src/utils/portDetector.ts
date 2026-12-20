/**
 * Utility to detect the backend server port dynamically
 */

const PORT_CACHE_KEY = 'hustlex_backend_port';
const PORT_CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

interface PortInfo {
  port: number;
  url: string;
  timestamp: number;
}

/**
 * Safely parse JSON from unknown
 */
function parseJson<T>(data: unknown): T | null {
  if (typeof data === 'object' && data !== null) {
    return data as T;
  }
  return null;
}

/**
 * Get cached port if still valid
 */
function getCachedPort(): number | null {
  if (typeof window === 'undefined') return null;

  try {
    const cached = localStorage.getItem(PORT_CACHE_KEY);
    if (cached) {
      const portInfo = parseJson<PortInfo>(JSON.parse(cached));
      if (portInfo && Date.now() - portInfo.timestamp < PORT_CACHE_TIMEOUT) {
        return portInfo.port;
      }
    }
  } catch {
    // ignore invalid cache
  }

  return null;
}

/**
 * Cache the detected port
 */
function cachePort(port: number): void {
  if (typeof window === 'undefined') return;

  try {
    const portInfo: PortInfo = { port, url: `http://localhost:${port}`, timestamp: Date.now() };
    localStorage.setItem(PORT_CACHE_KEY, JSON.stringify(portInfo));
  } catch {
    // ignore localStorage errors
  }
}

/**
 * Generic fetch helper with timeout
 */
async function fetchJson<T>(url: string, timeout = 1000): Promise<T | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
    if (response.ok) {
      const data = await response.json();
      return parseJson<T>(data);
    }
  } catch {
    // ignore errors
  }
  return null;
}

function isLocalHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

/**
 * Detect backend port using multiple methods (local development only)
 */
export async function detectBackendPort(basePort = 5000): Promise<number> {
  if (import.meta.env.VITE_API_URL || !isLocalHost()) {
    return basePort;
  }

  // 1️⃣ Check cache first
  const cachedPort = getCachedPort();
  if (cachedPort) {
    try {
      const resp = await fetch(`http://localhost:${cachedPort}/api/health`, { signal: AbortSignal.timeout(500) });
      if (resp.ok || resp.status === 429) return cachedPort;
    } catch {
      // cached port not working
    }
  }

  const commonPorts = Array.from(
    new Set([basePort, 5000, 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 3000, 3001])
  );

  // 2️⃣ Probe /api/port across candidate ports in parallel (fast)
  try {
    const port = await Promise.any(
      commonPorts.map(async (p) => {
        const data = await fetchJson<{ port: number }>(`http://localhost:${p}/api/port`, 800);
        if (data?.port) return data.port;
        throw new Error("no port");
      })
    );
    cachePort(port);
    return port;
  } catch {
    // continue to port.json / health fallback
  }

  // 3️⃣ Try port.json
  const fileData = await fetchJson<{ port: number }>('/port.json', 800);
  if (fileData?.port) {
    cachePort(fileData.port);
    return fileData.port;
  }

  // 4️⃣ Probe /api/health across candidate ports in parallel
  try {
    const port = await Promise.any(
      commonPorts.map(async (p) => {
        const resp = await fetch(`http://localhost:${p}/api/health`, {
          signal: AbortSignal.timeout(800),
        });
        if (resp.ok || resp.status === 429) return p;
        throw new Error("unhealthy");
      })
    );
    cachePort(port);
    return port;
  } catch {
    // fallback
  }

  // 5️⃣ Fallback
  return basePort;
}

/**
 * Get backend URL
 */
export async function getBackendUrl(): Promise<string> {
  // If VITE_API_URL is set, use it!
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  if (typeof window !== 'undefined' && window.location.hostname.includes('devtunnels')) {
    return `https://${window.location.hostname}`;
  }

  if (!isLocalHost()) {
    return typeof window !== 'undefined' ? window.location.origin : '';
  }

  const port = await detectBackendPort();
  return `http://localhost:${port}`;
}

export async function getBackendApiUrl(): Promise<string> {
  // If VITE_API_URL is set, use it with /api
  if (import.meta.env.VITE_API_URL) {
    return `${import.meta.env.VITE_API_URL}/api`;
  }
  
  const base = await getBackendUrl();
  return `${base}/api`;
}

/**
 * Synchronous versions (use cached or default)
 */
export function getBackendPortSync(defaultPort = 5000): number {
  const cached = getCachedPort();
  return cached || defaultPort;
}

export function getBackendUrlSync(): string {
  // If VITE_API_URL is set, use it!
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  if (typeof window !== 'undefined' && window.location.hostname.includes('devtunnels')) {
    return `https://${window.location.hostname}`;
  }

  if (!isLocalHost()) {
    return typeof window !== 'undefined' ? window.location.origin : '';
  }

  const port = getBackendPortSync();
  return `http://localhost:${port}`;
}

export function getBackendApiUrlSync(): string {
  // If VITE_API_URL is set, use it with /api
  if (import.meta.env.VITE_API_URL) {
    return `${import.meta.env.VITE_API_URL}/api`;
  }
  
  return `${getBackendUrlSync()}/api`;
}

// Automatically detect and cache the port only during local development
if (typeof window !== 'undefined' && isLocalHost() && !import.meta.env.VITE_API_URL) {
  detectBackendPort().catch(() => {});
}

