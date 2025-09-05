import { isAxiosError } from "axios";
import { CheckPasswordForm, ConfirmToken, ForgotPasswordForm, NewPasswordForm, RequestConfirmationCodeForm, User, UserLoginForm, UserRegistrationForm, userSchema } from "../types";
import api from "@/lib/axios";

export async function createAccount(formData: UserRegistrationForm) {
    try {
        const { data } = await api.post<string>('/auth/create-account', formData);
        return data;
    } catch (error) {
        console.log(error);

        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error
        }
        throw new Error(errorMsg)
    }
}

export async function authenticateUser(formData: UserLoginForm) {
    try {
        const { data } = await api.post<string>('/auth/login', formData);
        localStorage.setItem('AUTH_TOKEN', data)
        return data;
    } catch (error) {
        console.log(error);

        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error
        }
        throw new Error(errorMsg)
    }
}

export async function confirmAccount(formData: ConfirmToken) {
    try {
        const { data } = await api.post<string>('/auth/confirm-account', formData);
        return data
    } catch (error) {
        console.log(error);

        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error;
        }
        throw new Error(errorMsg);
    }
}

export async function requestConfirmationCode(formData: RequestConfirmationCodeForm) {
    try {
        const { data } = await api.post<string>('/auth/request-code', formData)
        return data;
    } catch (error) {
        console.log(error);
        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error
        }
        throw new Error(errorMsg);
    }
}

export async function forgotPassword(formData: ForgotPasswordForm) {
    try {
        const { data } = await api.post<string>('/auth/forgot-password', formData)
        return data
    } catch (error) {
        console.log(error)
        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error;
        }
        throw new Error(errorMsg);
    }
}

export async function validateToken(formData: ConfirmToken) {
    try {
        const { data } = await api.post<string>('/auth/validate-token', formData)
        return data
    } catch (error) {
        console.log(error);
        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error;
        }
        throw new Error(errorMsg)
    }
}

export async function updatePasswordWithToken({ formData, token }: { formData: NewPasswordForm, token: ConfirmToken['token'] }) {
    try {
        const { data } = await api.post<string>(`auth/update-password/${token}`, formData)
        return data
    } catch (error) {
        console.log(error)
        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error
        }
        throw new Error(errorMsg)
    }
}

export async function getUser() {
    try {
        const { data } = await api.get<User>('/auth/user');
        const response = userSchema.safeParse(data);
        if (response.success) {
            return response.data;
        }
    } catch (error) {
        console.log(error)
        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error
        }
        throw new Error(errorMsg)
    }
}

export async function checkPassword(formData: CheckPasswordForm) {
    try {
        const { data } = await api.post<string>('/auth/check-password', formData);
        return data
    } catch (error) {
        console.log(error)
        let errorMsg = "Hubo un error"
        if (isAxiosError(error) && error.response) {
            errorMsg = error.response.data.error
        }
        throw new Error(errorMsg)
    }
}