import ENVIRONMENT from "../config/environment.config.js"
import query_log_repository from "../repositories/query-log.repository.js"
import { encryptText } from "../utils/encryption.util.js"

/*
 IP del cliente que hizo la consulta.
 Detras de un proxy (por ejemplo Vercel) la IP real llega en x-forwarded-for.
*/
function getClientIp(request) {
    const forwarded_for = request.headers['x-forwarded-for']

    if (forwarded_for) {
        // x-forwarded-for puede traer varias IPs: la primera es la del cliente
        return forwarded_for.split(',')[0].trim()
    }

    return request.headers['x-real-ip'] || request.ip || request.socket?.remoteAddress || 'desconocida'
}

/*
 Endpoint consultado (plantilla de la ruta), por ejemplo /api/workspaces/:workspace_id.
 Si la ruta no existe en el servidor se guarda el path solicitado.
*/
function getEndpoint(request) {
    // request.path puede venir recortado por el router al momento de 'finish';
    // originalUrl siempre conserva el path completo (sin el query string)
    const request_path = request.originalUrl.split('?')[0]
    const route_path = request.route?.path

    if (!route_path) {
        return request_path.length > 1 && request_path.endsWith('/')
            ? request_path.slice(0, -1)
            : request_path
    }

    /*
    request.baseUrl se restaura cuando el router termina. Si la respuesta la
    envia el errorHandler global, al momento de 'finish' puede llegar vacio.
    Por eso reconstruimos el prefijo del router alineando los segmentos de la
    ruta resuelta con los del path real: '/api/auth/login' + '/login'
    => '/api/auth' + '/login' => '/api/auth/login'.
    */
    const path_segments = request_path.split('/').filter(Boolean)
    const route_segments = route_path.split('/').filter(Boolean)
    const mount_segments = path_segments.slice(
        0,
        Math.max(0, path_segments.length - route_segments.length)
    )

    return `/${[...mount_segments, ...route_segments].join('/')}`
}

/*
 REGLAS DE SEGURIDAD:
 - SIEMPRE que el endpoint COMENCE con /api/auth, NO se registra body (aunque sea POST/PUT/DELETE).
 - Esto incluye: login, register, reset-password, verify-email, forgot-password, etc.
 - Para TODO lo otro (workspaces, users, etc.), SIEMPRE se registra body encriptado en POST/PUT/DELETE.
*/
const METODOS_CON_BODY = new Set(['POST', 'PUT', 'DELETE'])

const RUTAS_SIN_BODY = new Set()

let logger_key_warning_shown = false

function normalizePath(path) {
    let decoded_path = path
    try {
        decoded_path = decodeURIComponent(path)
    }
    catch (error) {}
    return decoded_path.toLowerCase().replace(/\/+$/, '') || '/'
}

function getEncryptedBody(request, endpoint) {
    // 1. LA REGLA DE SEGURIDAD: Si el endpoint empieza con /api/auth, NUNCA registramos body
    const endpoint_lower = (endpoint || '').toLowerCase()
    const request_path_lower = (request.originalUrl || '').toLowerCase()

    // Verificar si es cualquier ruta de auth (no solo las 3 específicas)
    const es_ruta_auth = (
        endpoint_lower.startsWith('/api/auth/') ||
        endpoint_lower === '/api/auth' ||
        request_path_lower.startsWith('/api/auth/') ||
        request_path_lower === '/api/auth'
    )

    if (es_ruta_auth) {
        // Es una ruta de auth -> body = null (por seguridad, no se guarda ni encriptado)
        return null
    }

    // 2. Si el metodo no es POST/PUT/DELETE, NO registramos body
    if (!METODOS_CON_BODY.has(request.method)) {
        return null
    }

    // 3. TODO LO OTRO (workspaces, users, etc.) -> SIEMPRE registramos body encriptado
    const body = request.body
    if (body === undefined || body === null) {
        return null
    }

    if (typeof body === 'object' && Object.keys(body).length === 0) {
        return null
    }

    if (!ENVIRONMENT.LOGGER_PRIVATE_KEY) {
        if (!logger_key_warning_shown) {
            console.error('[QueryLogger] LOGGER_PRIVATE_KEY no esta configurada: el body no se registrara')
            logger_key_warning_shown = true
        }
        return null
    }

    try {
        return encryptText(JSON.stringify(body), ENVIRONMENT.LOGGER_PRIVATE_KEY)
    }
    catch (error) {
        console.error('[QueryLogger] No se pudo encriptar el body:', error.message)
        return null
    }
}

function queryLoggerMiddleware(request, response, next) {
    // Timestamp del momento en que llega la consulta
    const fecha_consulta = new Date()
    const inicio = process.hrtime.bigint()
    const ip = getClientIp(request)
    const url = request.originalUrl
    const metodo = request.method

    response.on('finish', async () => {
    const duracion_ms = Number(process.hrtime.bigint() - inicio) / 1e6
    const endpoint = getEndpoint(request)

    try {
        console.log('[QueryLogger] Intentando guardar:', metodo, endpoint)

        await query_log_repository.create({
            ip,
            url,
            endpoint,
            metodo,
            fecha_consulta,
            user_id: request.user?.id ?? null,
            workspace_id: request.workspace_id ?? request.workspace?._id ?? null,
            status: response.statusCode,
            duracion_ms: Math.round(duracion_ms * 100) / 100,
            body_encriptado: getEncryptedBody(request, endpoint)
        })

        console.log('[QueryLogger] Consulta guardada correctamente')
    } catch (error) {
        console.error('[QueryLogger] No se pudo guardar la consulta:', error)
    }
})
        

    next()
}

export default queryLoggerMiddleware