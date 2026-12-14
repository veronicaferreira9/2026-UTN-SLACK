import express from 'express'
import authMiddleware from '../middleware/auth.middleware.js'
import workspaceMiddleware from '../middleware/workspace.middleware.js'
import {
    createWorkspace,
    deleteWorkspace,
    getWorkspaceById,
    getWorkspaceMembers,
    getWorkspaces,
    updateWorkspace
} from '../controllers/workspace.controller.js'

const workspace_router = express.Router()

/* 
Route /api/workspaces
    GET / => Obtener lista de espacios de trabajo asociados a un usuario (Buscamos las membresias asociadas a un cierto usuario)
    POST / => Crear espacio de trabajo y membresia de creador
    GET /:workspace_id => Obtener los datos de un cierto espacio de trabajo
    PUT /:workspace_id => Actualizar nombre/descripcion del espacio de trabajo (owner, admin)
    DELETE /:workspace_id => Eliminar espacio de trabajo y sus membresias (owner)
*/

workspace_router.get(
    '/',
    authMiddleware,
    getWorkspaces
)

workspace_router.post(
    '/',
    authMiddleware,
    createWorkspace
)

workspace_router.get(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware([]),
    getWorkspaceById
)

workspace_router.get(
    '/:workspace_id/members',
    authMiddleware,
    workspaceMiddleware([]),
    getWorkspaceMembers
)

workspace_router.put(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware(['owner', 'admin']),
    updateWorkspace
)

workspace_router.delete(
    '/:workspace_id',
    authMiddleware,
    workspaceMiddleware(['owner']),
    deleteWorkspace
)

export default workspace_router

/* 
Crear los endpoints 

EJERCITACION PARA AHORA
- (owner) DELETE /api/workspace/:workspace_id => Elimina espacio de trabajo (HECHO)
- (owner, admin) PUT /api/workspace/:workspace_id => Actualizar nombre/descripcion del espacio de trabajo (HECHO)

Tarea:
- (todos) get /api/workspace/:workspace_id/members
- (owner, admin) DELETE /api/workspace/:workspace_id/members/:member_id
- (owner, admin) POST /api/workspace/:workspace_id/members/invite
    body: email (el email del usuario a invitar)
    - Revisar que el rol con el que se crea sea 'admin' o 'user'
    - Revisar que el usuario a invitar exista
    - Revisar que no este ya agregado al workspace (que tenga una membresia)
    - Crear la membresia con una propiedad 'invitacion_aceptada': false
    - Enviar un mail con un link para "aceptar invitacion" (debe tener una expiracion y debe enviar un token)
        - Ese link hara un GET hacia /api/workspace/:workspace_id/members/accept-invite/:invitation_token

- (todos) Unauthentified /api/workspace/:workspace_id/members/accept-invite/:invitation_token
    - Verifica que el invitation_token sea valido y edita la membersia para marcar que lo acepto
*/

/* 
/api/workspace/:workspace_id/channels
*/

/* workspace_router.use(
    '/:workspace_id/channels', 
    channel_router
) */
