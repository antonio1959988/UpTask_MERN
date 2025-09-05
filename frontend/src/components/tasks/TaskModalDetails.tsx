import { ChangeEvent, Fragment } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getTaskById, updateStatus } from '@/services/TaskAPI';
import { toast } from 'react-toastify';
import { formatDate } from '@/utils/utils';
import { statusTranslations } from '@/locales/es';
import { TaskStatus } from '@/types/index';
import NotesPanel from '../notes/NotesPanel';

export default function TaskModalDetails() {

    const location = useLocation()
    const navigate = useNavigate()
    const params = useParams()
    const searchParams = new URLSearchParams(location.search);
    const taskId = searchParams.get('task')!;
    const projectId = params.projectId!;
    const show = taskId ? true : false


    const { data, isError, isLoading, error } = useQuery({
        queryKey: ['taskDetail', taskId],
        queryFn: () => getTaskById({ projectId, taskId }),
        retry: false,
        enabled: !!taskId
    })

    const queryClient = useQueryClient()

    const { mutate } = useMutation({
        mutationFn: updateStatus,
        onError: (error) => {
            toast.error(error.message)
        },
        onSuccess: (data) => {
            toast.success(data)
            queryClient.invalidateQueries({ queryKey: ['detailProject', projectId] })
            queryClient.invalidateQueries({ queryKey: ['taskDetail', taskId] })
        }
    })

    const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const status = e.target.value as TaskStatus;
        const data = { projectId, taskId, status }
        mutate(data);
    }

    if (error && error.message) {
        setTimeout(() => {
            toast.error(error.message, { toastId: 'error' })
        }, 100)
    }

    if (isLoading) return "Cargando..."
    if (isError) return <Navigate to={`/proyectos/${projectId}`} />
    if (data) return (
        <>
            <Transition appear show={show} as={Fragment}>
                <Dialog as="div" className="relative z-10" onClose={() => navigate(location.pathname, { replace: true })}>
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black/60" />
                    </TransitionChild>

                    <div className="fixed inset-0 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4 text-center">
                            <TransitionChild
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 scale-95"
                                enterTo="opacity-100 scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 scale-100"
                                leaveTo="opacity-0 scale-95"
                            >
                                <DialogPanel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all p-16">
                                    <p className='text-sm text-slate-400'>Agregada el: {formatDate(data.createdAt)}</p>
                                    <p className='text-sm text-slate-400'>Última actualización: {formatDate(data.updatedAt)}</p>
                                    <DialogTitle
                                        as="h3"
                                        className="font-black text-4xl text-slate-600 my-5"
                                    >{data.name}
                                    </DialogTitle>
                                    <p className='text-lg text-slate-500 mb-2'>Descripción: {data.description}</p>

                                    {data.completedBy.length > 0 && (
                                        <>
                                            <p className='text-2xl text-slate-500 mb-2'>Historial de Cambios</p>
                                            <ol className='list-decimal'>
                                                {data.completedBy.map(activityLog => (
                                                    <li key={activityLog._id}>
                                                        <span className='font-bold text-slate-600'> {statusTranslations[activityLog.status]}</span>
                                                        <span>{' '} por: {activityLog.user.name}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        </>
                                    )}

                                    <div className='my-5 space-y-3'>
                                        <label className='font-bold'>Estado Actual: </label>
                                        <select className='w-full p-3 bg-white border border-gray-300' defaultValue={data.status} onChange={handleChange}>
                                            {Object.entries(statusTranslations).map(([key, value]) => (
                                                <option key={key} value={key}>{value}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <NotesPanel notes={data.notes} />

                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </>
    )
}