import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from '@/layouts/AppLayout';
import DashboardView from '@/views/DashboardView';
import CreateProjectView from './views/projects/CreateProjectView';
import EditProjectView from './views/projects/EditProjectView';
import ProjectDetailsView from './views/projects/ProjectDetailsView';
import AuthLayout from './layouts/AuthLayout';
import LoginView from './views/auth/LoginView';
import RegisterView from './views/auth/RegisterView';
import ConfirmAccountView from './views/auth/ConfirmAccountView';
import RequestNewCodeView from './views/auth/RequestNewCodeView';
import ForgotPasswordView from './views/auth/ForgotPasswordView';
import NewPasswordView from './views/auth/NewPasswordView';
import ProjectTeamView from './views/projects/ProjectTeamView';
import ProfileView from './views/profile/ProfileView';
import ChangePasswordView from './views/profile/ChangePasswordView';
import ProfileLayout from './layouts/ProfileLayout';
import NotFound from './views/404/NotFound';

export default function Router() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AppLayout/>}>
                    <Route path='/' element={<DashboardView/>} index />
                    <Route path='/proyectos/crear' element={<CreateProjectView/>} />
                    <Route path='/proyectos/:projectId' element={<ProjectDetailsView/>}/>
                    <Route path='/proyectos/:projectId/editar' element={<EditProjectView/>} />
                    <Route path='/proyectos/:projectId/colaboradores' element={<ProjectTeamView/>} />

                    <Route element={<ProfileLayout/>}>
                        <Route path='/perfil' element={<ProfileView />} />
                        <Route path='/perfil/cambiar-contrasena' element={<ChangePasswordView />} />
                    </Route>
                </Route>
                <Route element={<AuthLayout/>}>
                    <Route path='/iniciar-sesion' element={<LoginView/>} />
                    <Route path='/registrarse' element={<RegisterView/>} />
                    <Route path='/confirmar-cuenta' element={<ConfirmAccountView/>} />
                    <Route path='/nuevo-token' element={<RequestNewCodeView/>} />
                    <Route path='/reestablecer-contrasena' element={<ForgotPasswordView/>} />
                    <Route path='/nueva-contrasena' element={<NewPasswordView/>} />
                </Route>

                <Route element={<AuthLayout />}>
                    <Route path='*' element={<NotFound />} /> {/* 404 */}
                </Route>
            </Routes>
        </BrowserRouter>
    )
}