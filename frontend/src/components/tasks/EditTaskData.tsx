import { getTaskById } from "@/services/TaskAPI"
import { useQuery } from "@tanstack/react-query"
import { Navigate, useParams } from "react-router-dom"
import EditTaskModal from "./EditTaskModal";

export default function EditTaskData() {
    
    const queryParams = new URLSearchParams(location.search)
    const taskId = queryParams.get('editTask')!;

    const params = useParams();
    const projectId = params.projectId!;
    
    const { data, isError, isLoading } = useQuery({
        queryKey: ['editTask', taskId],
        queryFn: () => getTaskById({ projectId, taskId }),
        enabled: !!taskId,
        retry: false
        })

    if(isLoading) return "Cargando..."
    if(isError) return <Navigate to='/404'/>
    if(data) return (
        <EditTaskModal data={data} />
    )
}