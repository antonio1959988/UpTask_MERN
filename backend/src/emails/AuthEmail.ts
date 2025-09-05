import { transporter } from "../config/nodemailer";
import { Resend } from "resend";
import { exit } from 'node:process' 

interface IEmail {
    name: string
    email: string
    token: string
}

export class AuthEmail {
    static sendConfirmationEmail = async (user: IEmail) => {
        try {
            if(process.argv[2] === '--api') {
                await transporter.sendMail({
                    from: 'UpTask <admin@uptask.com>',
                    to: user.email,
                    subject: 'UpTask - Confirma tu cuenta',
                    text: 'UpTask - Confirma tu cuenta',
                    html: `
                        <p>Hola: ${user.name}, has creado tu cuenta en UpTask, ya casi esta todo listo, solo debes confirmar tu cuenta.</p>
                        <p>Visita el siguiente enlace: </p>
                        <a href="${process.env.FRONTEND_URL}/confirmar-cuenta">Confirmar cuenta</a>
                        <p>E ingresa el código: <b>${user.token}</b></p>
                        <p>Este token expira en 10 minutos</p>
                    `
                })

              } else {
                const resend = new Resend(process.env.EMAIL_API_KEY)
            
                resend.emails.send({
                  from: 'onboarding@resend.dev',
                  to: user.email,
                  subject: 'UpTask - Confirma tu cuenta',
                  text: 'UpTask - Confirma tu cuenta',
                  html: `
                        <p>Hola: ${user.name}, has creado tu cuenta en UpTask, ya casi esta todo listo, solo debes confirmar tu cuenta.</p>
                        <p>Visita el siguiente enlace: </p>
                        <a href="${process.env.FRONTEND_URL}/confirmar-cuenta">Confirmar cuenta</a>
                        <p>E ingresa el código: <b>${user.token}</b></p>
                        <p>Este token expira en 10 minutos</p>
                    `
                });
              }
        } catch (error) {
            console.log(error);
            exit(1);
        }
    }

    static sendPasswordResetToken = async (user: IEmail) => {
        try {
            if(process.argv[2] === '--api') {
                await transporter.sendMail({
                    from: 'UpTask <admin@uptask.com>',
                    to: user.email,
                    subject: 'UpTask - Reestablece tu password',
                    text: 'UpTask - Reestablece tu password',
                    html: `
                        <p>Hola: ${user.name}, has solicitado reestablecer tu password.</p>
                        <p>Visita el siguiente enlace: </p>
                        <a href="${process.env.FRONTEND_URL}/nueva-contrasena">Reestablecer contraseña</a>
                        <p>E ingresa el código: <b>${user.token}</b></p>
                        <p>Este token expira en 10 minutos</p>
                    `
                })

              } else {
                const resend = new Resend(process.env.EMAIL_API_KEY)
            
                resend.emails.send({
                  from: 'onboarding@resend.dev',
                  to: user.email,
                  subject: 'UpTask - Reestablece tu password',
                  text: 'UpTask - Reestablece tu password',
                  html: `
                        <p>Hola: ${user.name}, has solicitado reestablecer tu password.</p>
                        <p>Visita el siguiente enlace: </p>
                        <a href="${process.env.FRONTEND_URL}/nueva-contrasena">Reestablecer contraseña</a>
                        <p>E ingresa el código: <b>${user.token}</b></p>
                        <p>Este token expira en 10 minutos</p>
                    `
                });
              }
        } catch (error) {
            console.log(error);
            exit(1);
        }
    }
}