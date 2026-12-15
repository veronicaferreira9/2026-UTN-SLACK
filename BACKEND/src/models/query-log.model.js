import mongoose from 'mongoose'
import { USER_COLLECTION_NAME } from './user.model.js'
import { WORKSPACE_COLLECTION_NAME } from './workspace.model.js'

/*
Registro de las consultas que recibe la API.

El body de la request nunca se guarda en texto plano: solo se persiste
encriptado (AES-256-GCM) y unicamente en POST, PUT y DELETE que no esten
excluidos por seguridad.
*/
const query_log_schema = new mongoose.Schema(
    {
        ip: {
            type: String,
            required: true
        },
        // URL completa consultada (incluye el query string)
        url: {
            type: String,
            required: true
        },
        // Endpoint (plantilla de la ruta), por ejemplo /api/workspaces/:workspace_id
        endpoint: {
            type: String,
            required: true
        },
        metodo: {
            type: String,
            required: true,
            uppercase: true,
            enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']
        },
        fecha_consulta: {
            type: Date,
            default: Date.now
        },
        // Codigo HTTP con el que se respondio la consulta
        status: {
            type: Number,
            required: true,
            min: 100,
            max: 599
        },
        // Tiempo transcurrido desde que llego la consulta hasta que se respondio
        duracion_ms: {
            type: Number,
            required: true,
            min: 0
        },
        // Body encriptado (solo POST/PUT/DELETE no excluidos); null si no aplica
        body_encriptado: {
            type: String,
            default: null
        },
        // Solo se completa cuando la consulta fue autenticada
        fk_id_usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: USER_COLLECTION_NAME,
            default: null
        },
        fk_id_workspace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: WORKSPACE_COLLECTION_NAME,
            default: null
        }
    },
    {
        // Si MongoDB no esta conectado, el guardado falla de inmediato
        // en lugar de quedar en buffer mientras la API responde
        bufferCommands: false
    }
)

export const QUERY_LOG_COLLECTION_NAME = 'Consulta'
const QueryLog = mongoose.model(QUERY_LOG_COLLECTION_NAME, query_log_schema)

export default QueryLog
