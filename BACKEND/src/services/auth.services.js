/*
Capa de servicios de autenticacion.

Aca vive la logica de negocio de cada endpoint. Los controllers solo se
encargan de leer la request y responder la response; todo lo demas
(validaciones, repositorios, tokens, envio de mails) pasa por este modulo.
*/

import { createHash } from "node:crypto"
import ENVIRONMENT from "../config/environment.config.js"
import mailer_transporter from "../config/mailer.config.js"
import user_repository from "../repositories/user.repository.js"
import { compareHash, generateHash } from "../utils/bcrypt.util.js"
import ServerError from "../utils/error.utils.js"
import jwt from "jsonwebtoken"
import { buildResetPasswordTemplate, buildVerifyEmailTemplate } from "../utils/emails-templates/index.js"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const VERIFY_EMAIL_EXPIRATION = '7d'
const RESEND_VERIFICATION_MESSAGE = 'Se enviará un mail con los datos para verificar en caso de que esta cuenta sea real'
const RESET_PASSWORD_EXPIRATION = '1h'
const RESET_PASSWORD_MESSAGE = 'Si el email pertenece a una cuenta, te enviamos un enlace para restablecer tu contraseña'
const MIN_PASSWORD_LENGTH = 8

/*
Crea un token de verificacion y envia el correo con el link al frontend.
Se reutiliza tanto en el registro como en el reenvio.
*/
async function sendVerificationEmail(email) {
    const verify_email_token = jwt.sign(
        {
            email: email
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: VERIFY_EMAIL_EXPIRATION
        }
    )

    const verification_url = `${ENVIRONMENT.URL_FRONTEND}/verify-email?verification_token=${verify_email_token}`

    await mailer_transporter.sendMail(
        {
            to: email,
            from: ENVIRONMENT.GMAIL_USER,
            subject: "Verificá tu cuenta en Slack",
            html: buildVerifyEmailTemplate(verification_url)
        }
    )
}

/*
Huella del hash actual de la password.

La guardamos dentro del token de restablecimiento para que el enlace sea de un
solo uso: cuando la password cambia, el hash cambia y la huella deja de coincidir.
*/
function buildPasswordFingerprint(password_hash) {
    return createHash('sha256')
        .update(String(password_hash))
        .digest('hex')
        .slice(0, 16)
}

/*
Crea un token de restablecimiento y envia el correo con el link al frontend.
*/
async function sendResetPasswordEmail(email, password_hash) {
    const reset_token = jwt.sign(
        {
            email: email,
            purpose: 'reset-password',
            password_fingerprint: buildPasswordFingerprint(password_hash)
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: RESET_PASSWORD_EXPIRATION
        }
    )

    const reset_url = `${ENVIRONMENT.URL_FRONTEND}/reset-password?reset_token=${reset_token}`

    await mailer_transporter.sendMail(
        {
            to: email,
            from: ENVIRONMENT.GMAIL_USER,
            subject: "Restablecé tu contraseña en Slack",
            html: buildResetPasswordTemplate(reset_url)
        }
    )
}

export async function register({ username, email, password }) {
    if (!username || !email || !password) {
        throw new ServerError(
            "Email, password and username is required",
            400
        )
    }

    if (!EMAIL_REGEX.test(email)) {
        throw new ServerError(
            "Email is incorrect",
            400
        )
    }

    //Validar si el mail ya esta registrado
    const user_already_exist = await user_repository.getByEmail(email)
    if (user_already_exist) {
        throw new ServerError(
            'Email is already used',
            400
        )
    }

    /*
    Encriptamos la password para que en DB se guarde un dato irreversible.
    Viendo el dato irreversible es IMPROBABLE que se sepa el dato original.
    */
    const password_hash = await generateHash(password)

    await user_repository.create(username, email, password_hash)

    await sendVerificationEmail(email)

    return {
        message: "User registered successfully"
    }
}

export async function login({ email, password }) {
    if (
        !email || !password || typeof email !== "string" || typeof password !== "string"
    ) {
        throw new ServerError(
            "Email and password are required",
            400
        )
    }

    if (!EMAIL_REGEX.test(email)) {
        throw new ServerError(
            "Email is incorrect",
            400
        )
    }

    const user = await user_repository.getByEmail(email)

    if (!user) {
        throw new ServerError(
            "Invalid email or password",
            401
        )
    }

    //Compara el hash guardado en DB contra la contrasena que nos envio por body el cliente.
    const is_password_valid = await compareHash(password, user.password)
    if (!is_password_valid) {
        throw new ServerError(
            "Invalid email or password",
            401
        )
    }

    if (!user.email_verificado) {
        throw new ServerError(
            'Email no verificado',
            403
        )
    }

    const auth_token = jwt.sign(
        {
            //Aca va a info que queres guardar en la credencial
            id: user._id,
            name: user.nombre,
            email: user.email
        },
        ENVIRONMENT.JWT_SECRET_KEY //Firmamos con esto
    )

    return {
        auth_token
    }
}

/*
Reenvio del correo de verificacion.
Respondemos siempre lo mismo para no revelar si el email existe,
esta verificado o esta desactivado.
*/
export async function resendVerificationEmail(email) {
    if (!email || !EMAIL_REGEX.test(email)) {
        return {
            message: RESEND_VERIFICATION_MESSAGE
        }
    }

    const user_found = await user_repository.getByEmail(email)

    if (!user_found || !user_found.activo || user_found.email_verificado) {
        return {
            message: RESEND_VERIFICATION_MESSAGE
        }
    }

    await sendVerificationEmail(user_found.email)

    return {
        message: RESEND_VERIFICATION_MESSAGE
    }
}

/*
Verificacion del email a partir del token que llega desde el link del correo.
*/
export async function verifyEmail(verification_token) {
    if (!verification_token) {
        throw new ServerError('El token de verificacion es requerido', 400)
    }

    //Verificar el token
    let email
    try {
        ({ email } = jwt.verify(
            verification_token,
            ENVIRONMENT.JWT_SECRET_KEY
        ))
    }
    catch (error) {
        throw new ServerError('El token de verificacion es invalido o expiro', 400)
    }

    if (!email) {
        throw new ServerError('El token de verificacion es invalido o expiro', 400)
    }

    const user_found = await user_repository.getByEmail(email)

    //Si no existe el usuario error
    if (!user_found) {
        throw new ServerError('Usuario no encontrado', 404)
    }

    if (!user_found.activo) {
        throw new ServerError('Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error', 403)
    }

    //Si ya estas verificado deja de intentar verificarte
    if (user_found.email_verificado) {
        throw new ServerError('Ya estas verificado', 400)
    }

    //Actualizamos al usuario para verificarlo
    await user_repository.updateById(
        user_found._id,
        {
            email_verificado: true
        }
    )

    return {
        message: 'Usuario verificado exitosamente'
    }
}

/*
Solicitud de restablecimiento de contrasena.
Respondemos siempre lo mismo para no revelar si el email existe o esta activo.
*/
export async function forgotPassword(email) {
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
        return {
            message: RESET_PASSWORD_MESSAGE
        }
    }

    const user_found = await user_repository.getByEmail(email)

    if (!user_found || !user_found.activo) {
        return {
            message: RESET_PASSWORD_MESSAGE
        }
    }

    try {
        await sendResetPasswordEmail(user_found.email, user_found.password)
    }
    catch (error) {
        // No rompemos la respuesta generica si falla el envio del correo.
        console.log('[forgotPassword] No se pudo enviar el correo de restablecimiento:', error.message)
    }

    return {
        message: RESET_PASSWORD_MESSAGE
    }
}

/*
Restablecimiento de la contrasena a partir del token que llega desde el link del correo.
*/
export async function resetPassword(reset_token, password) {
    if (!reset_token || typeof reset_token !== 'string') {
        throw new ServerError('El token de restablecimiento es requerido', 400)
    }

    if (!password || typeof password !== 'string') {
        throw new ServerError('La nueva contraseña es requerida', 400)
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
        throw new ServerError(`La nueva contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`, 400)
    }

    //Verificar el token
    let payload
    try {
        payload = jwt.verify(
            reset_token,
            ENVIRONMENT.JWT_SECRET_KEY
        )
    }
    catch (error) {
        throw new ServerError('El token de restablecimiento es invalido o expiro', 400)
    }

    //Solo aceptamos tokens creados para restablecer la contrasena
    if (payload.purpose !== 'reset-password' || !payload.email) {
        throw new ServerError('El token de restablecimiento es invalido o expiro', 400)
    }

    const user_found = await user_repository.getByEmail(payload.email)

    if (!user_found) {
        throw new ServerError('El token de restablecimiento es invalido o expiro', 400)
    }

    if (!user_found.activo) {
        throw new ServerError('Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error', 403)
    }

    //El token ya se uso si la contrasena cambio desde que se genero
    if (payload.password_fingerprint !== buildPasswordFingerprint(user_found.password)) {
        throw new ServerError('El token de restablecimiento ya fue utilizado o es invalido', 400)
    }

    const password_hash = await generateHash(password)

    await user_repository.updateById(
        user_found._id,
        {
            password: password_hash
        }
    )

    return {
        message: 'Contraseña restablecida exitosamente'
    }
}
