import { Context } from 'elysia';
import { hris, hos, core_kon } from '../utils/db';
import bcrypt from 'bcryptjs';
import { createHash } from 'crypto';
import { RowDataPacket } from 'mysql2';

export const loginHOS = async ({ body, set, jwt }: Context & { jwt: any }) => {
    const { loginname, password } = body as { loginname: string; password: string };

    try {
        const hashedPassword = createHash('md5').update(password).digest('hex');

        const [rows] = await hos.execute<RowDataPacket[]>(
            `SELECT loginname, name as fullname FROM opduser WHERE loginname = ? AND passweb = ? AND ((account_disable <> "Y") OR account_disable IS NULL)`,
            [loginname, hashedPassword]
        );

        if (rows.length > 0) {
            const user = rows[0];
            const token = await jwt.sign({ loginname: user.loginname });
            set.status = 200;
            return {
                status: 200,
                data: { token },
                name: user.fullname
            };
        }

        set.status = 401;
        return {
            status: 401,
            error: 'Invalid loginname or password'
        };
    } catch (error) {
        console.error('Login error:', error);
        set.status = 500;
        return {
            status: 500,
            error: 'Internal server error'
        };
    }
};

export const loginHRIS = async ({ body, set, jwt }: Context & { jwt: any }) => {
    const { username, password } = body as { username: string; password: string };

    try {
        const [rows] = await hris.execute<RowDataPacket[]>(
            `SELECT id, username, password, CONCAT(pname, fname, ' ', lname) AS employee_name FROM users WHERE username = ?`,
            [username]
        );

        if (rows.length > 0) {
            const user = rows[0] as any;
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                set.status = 401;
                return { success: false, message: 'Invalid username or password' };
            }

            const token = await jwt.sign({
                id: user.id,
                username: user.username,
                name: user.employee_name
            });

            return {
                success: true,
                token,
                data: {
                    id: user.id,
                    username: user.username,
                    name: user.employee_name
                }
            };
        }

        set.status = 401;
        return {
            success: false,
            message: 'Invalid username or password'
        };
    } catch (error) {
        console.error('Login error:', error);
        set.status = 500;
        return {
            success: false,
            message: 'Internal Server Error'
        };
    }
};

export const loginCOREKON = async ({ body, set, jwt }: Context & { jwt: any }) => {
    const { username, password } = body as { username: string; password: string };

    try {
        const rows = await core_kon`
            SELECT id,username, password, id_card, CONCAT(pname, fname, ' ', lname) AS employee_name ,m."name" as mission_name,m1."name" as major_name,up.position_name
            FROM users u
            left join missions m on u.mission_id =m.mission_id
            left join majors m1 on u.major_id  =m1.major_id
            left join user_positions up on up.user_position_id =u.user_position_id
            WHERE username = ${username}
        `;

        if (rows.length === 0) {
            set.status = 401;
            return { success: false, message: 'Invalid username or password' };
        }

        const user = rows[0];
        const isMatch = await Bun.password.verify(password, user.password, 'argon2id');

        if (!isMatch) {
            set.status = 401;
            return { success: false, message: 'Invalid username or password' };
        }

        const token = await jwt.sign({ username: user.username });
        const weak = password === user.id_card;

        return {
            success: true,
            token,
            weak,
            data: {
                id : user.id,
                username: user.username,
                name: user.employee_name,
                mission_name: user.mission_name,
                major_name: user.major_name,
                position_name: user.position_name
            }
        };
    } catch (error) {
        console.error('Login error:', error);
        set.status = 500;
        return { success: false, message: 'Internal Server Error' };
    }
};

export const changePasswordCOREKON = async ({ body, set }: Context) => {
    const { id, old_password, new_password } = body as { id: number; old_password: string; new_password: string };

    try {
        const rows = await core_kon`
            SELECT id, password FROM users WHERE id = ${id}
        `;

        if (rows.length === 0) {
            set.status = 404;
            return { success: false, message: 'User not found' };
        }

        const dbUser = rows[0];
        const isMatch = await Bun.password.verify(old_password, dbUser.password, 'argon2id');

        if (!isMatch) {
            set.status = 401;
            return { success: false, message: 'Old password is incorrect' };
        }

        const hashedPassword = await Bun.password.hash(new_password, 'argon2id');

        await core_kon`
            UPDATE users SET password = ${hashedPassword} WHERE id = ${dbUser.id}
        `;

        return { success: true, message: 'Password changed successfully' };
    } catch (error) {
        console.error('Change password error:', error);
        set.status = 500;
        return { success: false, message: 'Internal Server Error' };
    }
};