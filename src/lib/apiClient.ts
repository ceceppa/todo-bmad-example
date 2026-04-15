const DEFAULT_HEADERS: Record<string, string> = {
    'Accept-Version': '1.x',
    'Content-Type': 'application/json',
};

export function getDefaultApiHeaders() {
    return DEFAULT_HEADERS;
}

export function buildApiUrl(path: string) {
    const normalizedPath = path.replace(/^\/+/, '');
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

    if (!apiBase) {
        return `/${normalizedPath}`;
    }

    return `${apiBase}/${normalizedPath}`;
}

export function getApiErrorMessage(payload: unknown) {
    if (typeof payload !== 'object' || payload === null) {
        return null;
    }

    const maybeError = (payload as { error?: { message?: unknown } }).error;
    if (!maybeError || typeof maybeError.message !== 'string') {
        return null;
    }

    return maybeError.message;
}