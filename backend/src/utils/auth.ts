import bcrypt from 'bcrypt';

export const hashPassword = async (password: string) => {
    try {
        const salt = await bcrypt.genSalt(10)
        return await bcrypt.hash(password, salt);
    } catch (error) {
        console.log(error)
    }
}

export const checkPassword = async (enteredPassword: string, storedHash: string ) => {
    try {
        return await bcrypt.compare(enteredPassword, storedHash);
    } catch (error) {
        console.log(error)
    }
}