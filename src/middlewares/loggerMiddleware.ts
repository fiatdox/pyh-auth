import { Elysia } from 'elysia';

const RESET  = '\x1b[0m';
const DIM    = '\x1b[2m';
const BOLD   = '\x1b[1m';

const METHOD_COLOR: Record<string, string> = {
    GET:    '\x1b[32m', // green
    POST:   '\x1b[34m', // blue
    PUT:    '\x1b[33m', // yellow
    PATCH:  '\x1b[35m', // magenta
    DELETE: '\x1b[31m', // red
};

function colorMethod(method: string): string {
    const color = METHOD_COLOR[method] ?? '\x1b[37m';
    return `${BOLD}${color}${method.padEnd(6)}${RESET}`;
}

function colorStatus(status: number): string {
    const s = String(status);
    if (typeof status === 'number') {
        if (status >= 500) return `\x1b[31m${s}\x1b[0m`; // Red
        if (status >= 400) return `\x1b[33m${s}\x1b[0m`; // Yellow
        if (status >= 300) return `\x1b[36m${s}\x1b[0m`; // Cyan
        if (status >= 200) return `\x1b[32m${s}\x1b[0m`; // Green
    }
    return s;
}

export const loggerMiddleware = new Elysia({ name: 'loggerMiddleware' })
    .derive({ as: 'global' }, async ({ request }) => {
        const startTime = Date.now();
        const clientIp =
            request.headers.get('x-forwarded-for') ??
            request.headers.get('x-real-ip') ??
            '::1';

        // clone ก่อน อ่าน body ได้ไม่กระทบ controller
        let requestBody: unknown = null;
        const contentType = request.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
            try {
                requestBody = await request.clone().json();
            } catch {
                requestBody = null;
            }
        }

        return { startTime, clientIp, requestBody };
    })
    .onAfterHandle({ as: 'global' }, ({ request, set, startTime, clientIp, requestBody }) => {
        const duration = Date.now() - startTime;
        const ip       = String(clientIp).padEnd(20);
        const method   = colorMethod(request.method);
        const path     = new URL(request.url).pathname.padEnd(38);
        const time     = `${DIM}${duration}ms${RESET}`.padEnd(9);
        const status   = colorStatus(Number(set.status ?? 200));

        console.log(`${ip} | ${method} | ${path} | ${time} | ${status}`);

        if (requestBody) {
            console.log(`${DIM}  body: ${JSON.stringify(requestBody)}${RESET}`);
        }
    });
