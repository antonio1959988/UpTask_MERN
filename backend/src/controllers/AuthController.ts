import type { Request, Response } from 'express';
import User from '../models/User';
import { checkPassword, hashPassword } from '../utils/auth';
import Token from '../models/Token';
import { AuthEmail } from '../emails/AuthEmail';
import { generateJWT } from '../utils/jwt';

export class AuthController {
    static createAccount = async (req: Request, res: Response) => {
        try {
            const { password, email } = req.body;

            // Prevent duplicate users
            const userExists = await User.findOne({ email })

            if (userExists) {
                const { message: error } = new Error("El usuario ya existe");
                res.status(409).json({ error });
                return;
            }

            // Create user
            const user = new User(req.body);

            // Hash password
            user.password = await hashPassword(password);

            // Generate token
            const token = new Token();
            token.user = user.id;

            await Promise.allSettled([
                // Send email
                AuthEmail.sendConfirmationEmail({
                    name: user.name,
                    email: user.email,
                    token: token.token
                }),
                token.save(),
                user.save()
            ])

            res.send('Cuenta creada, revisa tu email para confirmarla')
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static confirmAccount = async (req: Request, res: Response) => {
        try {
            const { token } = req.body
            const tokenExists = await Token.findOne({ token })

            if (!tokenExists) {
                const { message: error } = new Error('Token no válido')
                res.status(404).json({ error })
                return
            }

            const user = await User.findById(tokenExists.user);
            user.confirmed = true;
            Promise.allSettled([
                user.save(),
                tokenExists.deleteOne()
            ])
            res.send("Cuenta confirmada correctamente")

        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;
            const user = await User.findOne({ email })
            if (!user) {
                const { message: error } = new Error('Usuario no encontrado')
                res.status(404).json({ error });
                return
            }
            if (!user.confirmed) {
                const token = new Token();
                token.user = user.id;

                Promise.allSettled([
                    token.save(),
                    // Send confirmation email
                    await AuthEmail.sendConfirmationEmail({
                        name: user.name,
                        email: user.email,
                        token: token.token
                    })
                ])



                const { message: error } = new Error('La cuenta no ha sido confirmada, hemos enviado un nuevo token a tu correo')
                res.status(401).json({ error })
                return
            }

            // Validate password
            const isPasswordCorrect = await checkPassword(password, user.password);
            if (!isPasswordCorrect) {
                const { message: error } = new Error('La contraseña no es correcta')
                res.status(401).json({ error })
                return
            }

            const token = generateJWT({ id: user.id })
            res.send(token)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static requestConfirmationCode = async (req: Request, res: Response) => {
        try {
            const { email } = req.body

            // Find user
            const user = await User.findOne({ email })

            if (!user) {
                const { message: error } = new Error('El usuario no esta registrado')
                res.status(404).json({ error })
                return
            }

            if (user.confirmed) {
                const { message: error } = new Error('El usuario ya está confirmado');
                res.status(403).json({ error })
                return
            }

            const token = new Token();
            token.user = user.id;

            await Promise.allSettled([
                token.save(),
                AuthEmail.sendConfirmationEmail({
                    name: user.name,
                    email: user.email,
                    token: token.token
                })
            ])

            res.send("Se envió un nuevo token a tu correo")

        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static forgotPassword = async (req: Request, res: Response) => {
        try {
            const { email } = req.body

            const user = await User.findOne({ email })

            if (!user) {
                const { message: error } = new Error('El usuario no esta registrado')
                res.status(404).json({ error })
                return
            }

            // Generate token
            const token = new Token();
            token.user = user.id

            await Promise.allSettled([
                token.save(),
                // Send email
                AuthEmail.sendPasswordResetToken({
                    name: user.name,
                    email: user.email,
                    token: token.token
                })

            ])
            res.send("Revisa tu correo y sigue las instrucciones")

        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static validateToken = async (req: Request, res: Response) => {
        try {
            const { token } = req.body;

            const tokenExists = await Token.findOne({ token })

            if (!tokenExists) {
                const { message: error } = new Error('Token no válido');
                res.status(409).json({ error })
                return
            }

            res.send("Token válido, define tu nueva contraseña");
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static updatePasswordWithToken = async (req: Request, res: Response) => {
        try {
            const { token } = req.params;
            const { password } = req.body;

            const tokenExists = await Token.findOne({ token })

            if (!tokenExists) {
                const { message: error } = new Error('Token no válido')
                res.status(409).json({ error })
                return
            }

            const user = await User.findById(tokenExists.user)

            if (!user) {
                const { message: error } = new Error('Usuario no registrado')
                res.status(404).json({ error })
                return
            }

            user.password = await hashPassword(password);

            await Promise.allSettled([
                user.save(),
                tokenExists.deleteOne()
            ])

            res.send("La contraseña se modificó correctamente")

        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static user = async (req: Request, res: Response) => {
        res.json(req.user)
    }

    static updateProfile = async (req: Request, res: Response) => {
        const { name, email } = req.body;

        const userExists = await User.findOne({ email })

        if (userExists && userExists.id.toString() !== req.user.id.toString()) {
            const { message: error } = new Error('El correo ya está registrado')
            res.status(409).json({ error })
            return
        }
        req.user.name = name;
        req.user.email = email;

        try {
            await req.user.save()
            res.send("Perfil Actualizado Correctamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static updateCurrentUserPassword = async (req: Request, res: Response) => {
        const { current_password, password } = req.body;

        const user = await User.findById(req.user.id)
        const isPasswordCorrect = await checkPassword(current_password, user.password)

        if (!isPasswordCorrect) {
            const { message: error } = new Error('La contraseña actual no es correcta')
            res.status(401).json({ error })
            return
        }

        try {
            user.password = await hashPassword(password);
            await user.save()
            res.send("La contraseña se modificó correctamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

     static checkPassword = async (req: Request, res: Response) => {
         const { password } = req.body;

        const user = await User.findById(req.user.id)
        const isPasswordCorrect = await checkPassword(password, user.password)

        if (!isPasswordCorrect) {
            const { message: error } = new Error('La contraseña no es correcta')
            res.status(401).json({ error })
            return
        }

        res.send("Contraseña Correcta")
    }
}