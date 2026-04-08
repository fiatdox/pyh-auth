import { Elysia } from 'elysia';
import { jwt } from '@elysiajs/jwt';

export const authMiddleware = new Elysia({ name: 'authMiddleware' })
    .use(
        jwt({
            name: 'jwt',
            secret: process.env.JWT_SECRET as string,
        })
    )
    .derive({ as: 'scoped' }, async ({ jwt, headers, set }) => {
        const authorization = headers['authorization'];

        if (!authorization || !authorization.startsWith('Bearer ')) {
            set.status = 401;
            throw new Error('Unauthorized: Missing token');
        }

        const token = authorization.split(' ')[1];
        const payload = await jwt.verify(token);

        if (!payload) {
            set.status = 401;
            throw new Error('Unauthorized: Invalid or expired token');
        }

        return { user: payload };
    });
