import { Elysia, t } from 'elysia';
import { jwt } from '@elysiajs/jwt';
import { loginHOS, loginHRIS, loginCOREKON, changePasswordCOREKON } from '../controllers/authControllers';
import { authMiddleware } from '../middlewares/authMiddleware';

export const authRoute = new Elysia({ prefix: '/auth' })
    .use(
        jwt({
            name: 'jwt',
            secret: process.env.JWT_SECRET as string,
            exp: '2h',
        })
    )
    .post('/login/hos', loginHOS, {
        body: t.Object({
            loginname: t.String(),
            password: t.String(),
        }),
    })
    .post('/login/hris', loginHRIS, {
        body: t.Object({
            username: t.String(),
            password: t.String(),
        }),
    })
    .post('/login/core-kon', loginCOREKON, {
        body: t.Object({
            username: t.String(),
            password: t.String(),
        }),
    })
    .use(authMiddleware)
    .post('/change-password/core-kon', changePasswordCOREKON, {
        body: t.Object({
            id: t.Number(),
            old_password: t.String(),
            new_password: t.String(),
        }),
    });
