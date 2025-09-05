import Task, { ITask } from "../models/Task";
import { Request, Response, NextFunction } from 'express';

declare global {
    namespace Express {
        interface Request {
            task: ITask
        }
    }
}

export async function taskExists(req: Request, res: Response, next: NextFunction) {
    try {
        const task = await Task.findById(req.params.taskId);
            if(!task) {
                const { message: error } = new Error('Tarea no encontrada')
                res.status(404).json({ error })
                return;
            }
            req.task = task;
            next()
    } catch (error) {
        res.status(500).json({ error: 'Hubo un error' })
    }
}

export function taskBelongsToProject(req: Request, res: Response, next: NextFunction) {
    if(req.task.project.toString() !== req.project.id.toString()) {
        const { message: error } = new Error('La tarea no pertenece al proyecto indicado')
        res.status(400).json({ error })
        return;
    }
    next();
}

export function hasAuthorization(req: Request, res: Response, next: NextFunction) {
    if(req.user.id.toString() !== req.project.manager.toString()) {
        const { message: error } = new Error('No tienes autorización')
        res.status(400).json({ error })
        return;
    }
    next();
}