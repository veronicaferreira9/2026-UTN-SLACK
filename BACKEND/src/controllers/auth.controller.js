import ENVIRONMENT from "../config/environment.config.js"
import user_repository from "../repositories/user.repository.js"
import { compareHash, generateHash } from "../utils/bcrypt.util.js"
import ServerError from "../utils/error.utils.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import mailer_transporter from "../config/mailer.config.js"
import { buildVerifyEmailTemplate } from "../utils/email-templates.util.js"

/* 
Para enviar en una request HTTP info a una API usamos el body

Las consultas (request) tipo GET NO TIENEN body
El body puede ser de distintos tipos de dato:
    Hoy vamos a usar JSON, para poder usar JSON nuestra API debe estar preparada para recibir ese tipo de informacion
*/

export async function register(request, response) {

    console.log("[REGISTER]", request.body)
    const { username, email, password } = request.body

    if (!username || !email || !password) {
        throw new ServerError(
            "Email, password and username is required",
            400
        )
    }

    if (!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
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
    Encriptamos la password para que en DB se guarde un dato irreversible 
    Viendo el dato irreversible es IMPROBABLE que se sepa el dato original
    */
    const password_hash = await generateHash(password)

    await user_repository.create(username, email, password_hash)


    const verify_email_token = jwt.sign(
        {
            email: email
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: '7d' // -> expira en 7 dias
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


    return response.status(201).send({
        ok: true,
        status: 201,
        message: "User registered successfully"
    })
}

/* 
Crear la funcion login(request, response)
Esta funcion debe primero verificar que por body llegue un email y una password
Debe verificar que el email tenga formato de email
Debe buscar por email al usuario y verificar que este exista (Sino decir 404 Usuario no encontrado)
Comparar el hash guardado en DB contra la contraseña que nos envio por body el cliente 
    - SI es incorrecto decir (400 Credenciales incorrectas)
    - Si es correcto decir (200 Usuario autentificado exitosamente)

Este controlador debe estar en el endpoint
POST /api/auth/login


PASO A PASO

1. Verificar si hay email y password -> 400 Bad Request
2. Verificar email -> 400 Bad request
3. Verificar si el usuario existe (buscar al usuario en DB por email) -> 404 Not found
4. De ese usuario buscado comparar el hash guardado en DB contra la password que pasa el cliente por body -> 401 Credenciales incorrectas
5. Dar mensaje de exito si todo esta bien hasta ahi
*/


export async function login(request, response) {
    const { email, password } = request.body;
    if (
        !email || !password || typeof email !== "string" || typeof password !== "string"
    ) {
        throw new ServerError(
            "Email and password are required",
            400
        );
    }


    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { 
        throw new ServerError(
            "Email is incorrect",
            400
        );
    }

    const user = await user_repository.getByEmail(email)

    if (!user) {
        throw new ServerError(
            "Invalid email or password",
            401
        );
    }

    //Compara el hash guardado en DB contra la contraseña que nos envió por body el cliente.
    const isPasswordValid = await compareHash(password, user.password); 
    if (!isPasswordValid) {
        throw new ServerError(
            "Invalid email or password",
            401
        );
    }


if(!user.email_verificado){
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


    

    return response.status(200).send({
        ok: true,
        message: "You have logged in successfully",
        status: 200,
        data: {
            auth_token
        }
    });
}




/*
Reenvio del correo de verificacion:
recibe el email por parametro, crea un token nuevo y envia el mail.
*/
export async function resendEmailVerification (request, response){
    const {email} = request.params

    /*
    Respondemos siempre lo mismo para no revelar si el email existe,
    esta verificado o esta desactivado.
    */
    const generic_response = {
        ok: true,
        status: 200,
        message: 'Se enviará un mail con los datos para verificar en caso de que esta cuenta sea real'
    }

    if(!email || !(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))){
        return response.status(200).send(generic_response)
    }

    const user_found = await user_repository.getByEmail(email)

    if(!user_found || !user_found.activo || user_found.email_verificado){
        return response.status(200).send(generic_response)
    }

    const verify_email_token = jwt.sign(
        {
            email: user_found.email
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: '7d'
        }
    )

    const verification_url = `${ENVIRONMENT.URL_FRONTEND}/verify-email?verification_token=${verify_email_token}`

    await mailer_transporter.sendMail(
        {
            to: user_found.email,
            from: ENVIRONMENT.GMAIL_USER,
            subject: "Verificá tu cuenta en Slack",
            html: buildVerifyEmailTemplate(verification_url)
        }
    )

    return response.status(200).send(generic_response)
}


/*
Compatibilidad con links de verificacion viejos:
antes el correo apuntaba a /api/auth/verify-email/:token.
Ahora redirigimos ese token a la pantalla del frontend.
*/
export function redirectVerifyEmail (request, response){
    const {verify_email_token} = request.params
    return response.redirect(
        `${ENVIRONMENT.URL_FRONTEND}/verify-email?verification_token=${encodeURIComponent(verify_email_token)}`
    )
}


export async function verifyEmail (request, response){
    const {verification_token} = request.query

    /*
    Si el endpoint se abre desde un navegador (por ejemplo, un link viejo del correo),
    redirigimos a la pantalla del frontend. Las llamadas fetch del frontend no envian
    "text/html" en el header Accept, por lo que siguen recibiendo el JSON.
    */
    if((request.headers.accept || '').includes('text/html')){
        const query_string = verification_token
            ? `?verification_token=${encodeURIComponent(verification_token)}`
            : ''

        return response.redirect(
            `${ENVIRONMENT.URL_FRONTEND}/verify-email${query_string}`
        )
    }

    if(!verification_token){
        throw new ServerError('El token de verificacion es requerido', 400)
    }

    //Verificar el token
    let email
    try {
        ({email} = jwt.verify(
            verification_token,
            ENVIRONMENT.JWT_SECRET_KEY
        ))
    }
    catch(error){
        throw new ServerError('El token de verificacion es invalido o expiro', 400)
    }

    const user_found = await user_repository.getByEmail(email)

    //Si no existe el usuario error
    if(!user_found){
        throw new ServerError('Usuario no encontrado', 404)
    }

    if(!user_found.activo){
        throw new ServerError('Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error', 403)
    }

    //Si ya estas verificado deja de intentar verificarte
    if(user_found.email_verificado){
        throw new ServerError('Ya estas verificado', 400)
    }

    //Actualizamos al usuario para verificarlo
    await user_repository.updateById(
        user_found._id, 
        {
            email_verificado: true
        }
    )

    return response.status(200).send(
        {
            ok: true, 
            status: 200,
            message: 'Usuario verificado exitosamente'
        }
    )
}