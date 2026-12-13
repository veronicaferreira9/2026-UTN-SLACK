/*
Controller de autenticacion.

Solo maneja la capa HTTP: lee la request, llama al servicio correspondiente
y arma la response. La logica de negocio vive en services/auth.services.js.
*/

import ENVIRONMENT from "../config/environment.config.js"
import * as auth_service from "../services/auth.services.js"

export async function register(request, response) {
    const { message } = await auth_service.register(request.body)

    return response.status(201).send({
        ok: true,
        status: 201,
        message
    })
}

export async function login(request, response) {
    const { auth_token } = await auth_service.login(request.body)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "You have logged in successfully",
        data: {
            auth_token
        }
    })
}

export async function forgotPassword(request, response) {
    const { message } = await auth_service.forgotPassword(request.body?.email)

    return response.status(200).send({
        ok: true,
        status: 200,
        message
    })
}

export async function resetPassword(request, response) {
    const { reset_token, password } = request.body || {}

    const { message } = await auth_service.resetPassword(reset_token, password)

    return response.status(200).send({
        ok: true,
        status: 200,
        message
    })
}

export async function resendEmailVerification(request, response) {
    const { message } = await auth_service.resendVerificationEmail(request.params.email)

    return response.status(200).send({
        ok: true,
        status: 200,
        message
    })
}

/*
Compatibilidad con links de verificacion viejos:
antes el correo apuntaba a /api/auth/verify-email/:token.
Ahora redirigimos ese token a la pantalla del frontend.
*/
export function redirectVerifyEmail(request, response) {
    const { verify_email_token } = request.params

    return response.redirect(
        `${ENVIRONMENT.URL_FRONTEND}/verify-email?verification_token=${encodeURIComponent(verify_email_token)}`
    )
}

export async function verifyEmail(request, response) {
    const { verification_token } = request.query

    /*
    Si el endpoint se abre desde un navegador (por ejemplo, un link viejo del correo),
    redirigimos a la pantalla del frontend. Las llamadas fetch del frontend no envian
    "text/html" en el header Accept, por lo que siguen recibiendo el JSON.
    */
    if ((request.headers.accept || '').includes('text/html')) {
        const query_string = verification_token
            ? `?verification_token=${encodeURIComponent(verification_token)}`
            : ''

        return response.redirect(
            `${ENVIRONMENT.URL_FRONTEND}/verify-email${query_string}`
        )
    }

    const { message } = await auth_service.verifyEmail(verification_token)

    return response.status(200).send({
        ok: true,
        status: 200,
        message
    })
}
