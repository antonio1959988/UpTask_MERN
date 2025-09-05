import { Request, Response, NextFunction } from "express"
import { decodeJWT } from "../utils/jwt"
import User, { IUser } from "../models/User"

declare global {
    namespace Express {
        interface Request {
            user?: IUser
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    // Validate JWT
    const bearer = req.headers.authorization
    if (!bearer) {
        const { message: error } = new Error('No autorizado')
        res.status(401).json({ error })
        return
    }

    const [, token] = bearer.split(' ')

    try {
        const decoded = decodeJWT(token);

        if (typeof decoded === "object" && decoded.id) {
            const user = await User.findById(decoded.id).select('_id name email')

            if (user) {
                req.user = user
            } else {
                throw new Error()
            }
        }
    } catch (error) {
        res.status(500).json({ error: 'Token no válido' })
        return
    }
    next()
}

export const requestKey = async (req: Request, res: Response, next: NextFunction) => {
    // Validate api key
    const secret = req.headers['x-api-key'] === process.env.API_KEY
    if (!secret) {
        const { message: error } = new Error('Error de autorización: API-KEY')
        res.status(401).json({ error })
        return
    }
    next()
}