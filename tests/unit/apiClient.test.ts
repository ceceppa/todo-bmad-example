import { expect, test } from 'vitest';
import { buildApiUrl } from '@/lib/apiClient';

test('buildApiUrl joins base URL and path without duplicate slashes', () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com/';

    expect(buildApiUrl('/todos')).toBe('https://api.example.com/todos');
});
