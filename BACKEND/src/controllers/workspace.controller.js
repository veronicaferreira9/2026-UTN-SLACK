/*
Controller de espacios de trabajo.

Solo maneja la capa HTTP: lee la request, llama al servicio correspondiente
y arma la response. La logica de negocio vive en services/workspace.services.js.
La validacion de existencia, membresia y roles vive en
middleware/workspace.middleware.js.
*/

import * as workspace_service from "../services/workspace.services.js"

/*
Obtener la lista de espacios de trabajo asociados al usuario autenticado
*/
export async function getWorkspaces(request, response) {
    const workspaces_obtenidos = await workspace_service.getAllWorkspacesByUserId(request.user.id)

    return response.status(200).send({
        ok: true,
        message: "Obtenidos todos los datos",
        status: 200,
        data: {
            workspaces: workspaces_obtenidos
        }
    })
}

/*
Crear espacio de trabajo y la membresia del creador como 'owner'
*/
export async function createWorkspace(request, response) {
    const { workspace_created, owner_membership } = await workspace_service.createWorkspace(
        request.user.id,
        request.body
    )

    request.workspace_id = workspace_created._id

    return response.status(201).send({
        ok: true,
        status: 201,
        message: "Por ahora todo bien",
        data: {
            workspace_created,
            owner_membership
        }
    })
}

/*
Obtener los datos de un espacio de trabajo.
El middleware ya valido la existencia y la membresia, y dejo el workspace en request.workspace
*/
export function getWorkspaceById(request, response) {
    const workspace_selected = workspace_service.getWorkspaceDetails(request.workspace)

    return response.status(200).send({
        ok: true,
        message: "Workspace obtenido correctamente",
        status: 200,
        data: {
            workspace_selected
        }
    })
}

/*
Actualizar nombre y descripcion de un espacio de trabajo (owner, admin)
*/
export async function updateWorkspace(request, response) {
    const { workspace_id } = request.params

    const workspace_updated = await workspace_service.updateWorkspace(workspace_id, request.body)

    return response.status(200).send({
        ok: true,
        message: "Workspace actualizado correctamente",
        status: 200,
        data: {
            workspace_updated
        }
    })
}

/*
Eliminar un espacio de trabajo y todas sus membresias (owner)
*/
export async function deleteWorkspace(request, response) {
    await workspace_service.deleteWorkspace(request.workspace)

    return response.status(200).send({
        ok: true,
        message: "Workspace eliminado correctamente",
        status: 200,
        data: {
            workspace_deleted: request.workspace
        }
    })
}

/*
Obtener los miembros de un espacio de trabajo
*/
export async function getWorkspaceMembers(request, response) {
    const miembros = await workspace_service.getWorkspaceMembers(request.params.workspace_id)

    return response.status(200).send({
        ok: true,
        message: "Miembros obtenidos correctamente",
        status: 200,
        data: {
            miembros
        }
    })
}
