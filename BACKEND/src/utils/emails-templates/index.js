/*
Punto de entrada de los templates de emails.
Cada template vive en su propio archivo y se exporta como una funcion
que recibe los datos necesarios y devuelve el HTML del correo.
*/

export { buildVerifyEmailTemplate } from './verify-email.template.js'
export { buildResetPasswordTemplate } from './reset-password.template.js'
