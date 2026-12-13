import express from 'express'
import { forgotPassword, login, redirectVerifyEmail, register, resendEmailVerification, resetPassword, verifyEmail } from '../controllers/auth.controller.js'

const auth_router = express.Router()

/* 
Validacion del email del usuario
*/
auth_router.post('/register', register)

/* 
Cuando un usuario inicia sesion debemos crear de alguna forma la sesion
*/
auth_router.post('/login', login)

auth_router.get('/verify-email', verifyEmail)

// Reenvio del correo de verificacion
auth_router.get('/verify-email/:email/resend', resendEmailVerification)

/* 
Restablecimiento de contrasena
*/
auth_router.post('/forgot-password', forgotPassword)

auth_router.post('/reset-password', resetPassword)

// Compatibilidad con links viejos que traian el token en la ruta
auth_router.get('/verify-email/:verify_email_token', redirectVerifyEmail)

export default auth_router