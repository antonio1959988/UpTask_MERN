import type { Request, Response } from "express"
import User from "../models/User"

export class TeamMemberController {

    static findMemberByEmail = async (req: Request, res: Response) => {
        const { email } = req.body
        try {
            // Find user
            const user = await User.findOne({ email }).select('id email name')

            if (!user) {
                const { message: error } = new Error("Usuario no encontrado")
                res.status(404).json({ error })
                return
            }
            res.send(user)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }

    }

    static addMemberById = async (req: Request, res: Response) => {
        const { id } = req.body
        try {
            // Find user
            const user = await User.findById(id).select('id')

            if (!user) {
                const { message: error } = new Error('Usuario no encontrado')
                res.status(404).json({ error })
                return
            }

            if (req.project.team.some(team => team.toString() === user.id.toString())) {
                const { message: error } = new Error('El usuario ya existe en el proyecto')
                res.status(409).json({ error })
                return
            }

            req.project.team.push(user);
            await req.project.save()

            res.send("Usuario agregado correctamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static removeMemberById = async (req: Request, res: Response) => {
        const { userId } = req.params

        try {
            if (!req.project.team.some(team => team.toString() === userId)) {
                const { message: error } = new Error('El usuario no existe en el proyecto')
                res.status(409).json({ error })
                return
            }

            req.project.team = req.project.team.filter(teamMember => teamMember.toString() !== userId)
            await req.project.save();
            res.send("Usuario eliminado correctamente")
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static getProjectTeam = async (req: Request, res: Response) => {
        try {
            const project = await req.project.populate({
                path: 'team',
                select: 'id email name'
            })
            res.json(project.team)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }
}