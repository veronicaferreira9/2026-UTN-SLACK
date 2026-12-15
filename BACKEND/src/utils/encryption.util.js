import crypto from 'node:crypto'

/*
Encriptacion simetrica para los datos sensibles del logger.
Se usa AES-256-GCM: ademas de cifrar, permite detectar si el contenido
fue alterado (auth tag).
*/

const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 12

/*
Deriva una clave de 32 bytes (AES-256) a partir de LOGGER_PRIVATE_KEY.
La misma clave es necesaria para desencriptar.
*/
function deriveKey(private_key) {
    return crypto.createHash('sha256').update(private_key).digest()
}

/*
Devuelve un string con el formato:
    aes-256-gcm:<iv_base64>:<auth_tag_base64>:<contenido_base64>
*/
export function encryptText(plain_text, private_key) {
    if (!private_key) {
        throw new Error('LOGGER_PRIVATE_KEY no esta configurada')
    }

    const iv = crypto.randomBytes(IV_LENGTH)
    const cipher = crypto.createCipheriv(ALGORITHM, deriveKey(private_key), iv)

    const encrypted = Buffer.concat([
        cipher.update(plain_text, 'utf8'),
        cipher.final()
    ])
    const auth_tag = cipher.getAuthTag()

    return [
        ALGORITHM,
        iv.toString('base64'),
        auth_tag.toString('base64'),
        encrypted.toString('base64')
    ].join(':')
}

export function decryptText(payload, private_key) {
    if (!private_key) {
        throw new Error('LOGGER_PRIVATE_KEY no esta configurada')
    }

    const [algorithm, iv_base64, auth_tag_base64, encrypted_base64] = payload.split(':')

    if (algorithm !== ALGORITHM || !iv_base64 || !auth_tag_base64 || !encrypted_base64) {
        throw new Error('El contenido encriptado no tiene un formato valido')
    }

    const decipher = crypto.createDecipheriv(
        ALGORITHM,
        deriveKey(private_key),
        Buffer.from(iv_base64, 'base64')
    )
    decipher.setAuthTag(Buffer.from(auth_tag_base64, 'base64'))

    return Buffer.concat([
        decipher.update(Buffer.from(encrypted_base64, 'base64')),
        decipher.final()
    ]).toString('utf8')
}
