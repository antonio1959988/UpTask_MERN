import { Request, Response } from "express"
import Project from "../models/Project"

export class ProjectController {

    static createProject = async (req: Request, res: Response) => {
        const project = new Project(req.body);

        // Asign manager
        project.manager = req.user.id

        try {
            await project.save();
            res.send('Proyecto Creado Correctamente')
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static getAllProjects = async (req: Request, res: Response) => {
        try {
            const projects = await Project.find({ 
                // Condiciones
                $or: [
                    { manager: { $in: req.user.id } },
                    { team: { $in: req.user.id } }
                ]
             })
            res.json(projects)
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static getProjectById = async (req: Request, res: Response) => {
        try {
            const project = await Project.findById(req.params.id).populate('tasks') // Populate trae el contenido de cada task

            if(!project) {
                const { message: error } = new Error("Proyecto no encontrado")
                res.status(404).json({ error });
                return;
            }

            if(project.manager.toString() !== req.user.id.toString() && !project.team.includes(req.user.id)) {
                const { message: error } = new Error("Acción no válida")
                res.status(401).json({ error });
                return;
            }
            res.json(project);
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static updateProject = async (req: Request, res: Response) => {
        try {
            req.project.clientName = req.body.clientName;
            req.project.projectName = req.body.projectName;
            req.project.description = req.body.description;
            await req.project.save();
            res.send('Proyecto Actualizado')

        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' })
        }
    }

    static deleteProject = async (req: Request, res: Response) => {
        try {
            await req.project.deleteOne();
            res.send('Proyecto eliminado')
        } catch (error) {
            res.status(500).json({ error: 'Hubo un error' });
        }
    }
}