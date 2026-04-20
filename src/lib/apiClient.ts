const DEFAULT_HEADERS: Record<string, string> = {
    'Accept-Version': '1.x',
    'Content-Type': 'application/json',
};

export function getDefaultApiHeaders() {
    return DEFAULT_HEADERS;
}

export function buildApiUrl(path: string | null | undefined) {
    const safePath = typeof path === 'string' ? path : '';
    const normalizedPath = safePath.replace(/^\/+/, '');
    const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

    if (!apiBase) {
        return `/${normalizedPath}`;
    }

    return `${apiBase}/${normalizedPath}`;
}

export function getApiErrorMessage(payload: unknown) {
    if (typeof payload === 'string') {
        return payload;
    }

    if (typeof payload !== 'object' || payload === null) {
        return 'An error occurred';
    }

    const obj = payload as {
        error?: unknown;
        message?: unknown;
        errors?: unknown;
        data?: { error?: unknown; message?: unknown };
        response?: { data?: { error?: unknown; message?: unknown; errors?: unknown } };
    };

    if (typeof obj.message === 'string') {
        return obj.message;
    }

    if (typeof obj.error === 'string') {
        return obj.error;
    }

    if (typeof obj.data?.error === 'string') {
        return obj.data.error;
    }

    if (typeof obj.data?.message === 'string') {
        return obj.data.message;
    }

    const nestedError = obj.error as { message?: unknown } | undefined;
    if (nestedError && typeof nestedError.message === 'string') {
        return nestedError.message;
    }

    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
        const first = obj.errors[0] as { message?: unknown };
        if (typeof first?.message === 'string') {
            return first.message;
        }
    }

    const deep = obj.response?.data;
    if (deep) {
        if (typeof deep.message === 'string') {
            return deep.message;
        }
        if (typeof deep.error === 'string') {
            return deep.error;
        }
        if (Array.isArray(deep.errors) && deep.errors.length > 0) {
            const first = deep.errors[0] as { message?: unknown };
            if (typeof first?.message === 'string') {
                return first.message;
            }
        }
    }

    return 'An error occurred';
}