import { Elysia } from 'elysia';
import { rateLimit } from 'elysia-rate-limit';
import { authRoute } from './routes/authRoute';

// Import middlewares
import { loggerMiddleware } from './middlewares/loggerMiddleware';
import { securityMiddleware } from './middlewares/securityMiddleware';
import { corsMiddleware } from './middlewares/coreMiddlerware';


const app = new Elysia()

    // Logger
    .use(loggerMiddleware)

    // Use middlewares
    .use(securityMiddleware)
    .use(corsMiddleware)

    // Rate limiting middleware
    .use(rateLimit({
        duration: 60000, // 1 นาที (หน่วยเป็น milliseconds)
        max: 50,        // จำกัดสูงสุด 50 requests ต่อ IP ภายในระยะเวลาที่กำหนด
        errorResponse: 'Rate limit exceeded. Please try again later.' // ข้อความเมื่อเกินลิมิต
    }))
    
    // Use routes
    .use(authRoute)
    .get('/', () => 'Hello Elysia')
    .listen(4000);

console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
