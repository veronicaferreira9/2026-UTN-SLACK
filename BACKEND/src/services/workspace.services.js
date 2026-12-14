/*
Capa de servicios de espacios de trabajo.

Aca vive la logica de negocio de cada endpoint. Los controllers solo se
encargan de leer la request y responder la response; el acceso a datos pasa
por los repositorios.

La validacion de existencia del workspace, membresia y roles NO vive aca:
eso lo resuelve middleware/workspace.middleware.js antes de llegar al controller.
*/

import member_repository from "../repositories/member.repository.js"
import workspace_repository from "../repositories/workspace.repository.js"
import ServerError from "../utils/error.utils.js"

/*
Obtener la lista de espacios de trabajo asociados a un usuario
(buscamos las membresias de ese usuario) y, para cada workspace,
su lista de miembros con nombre y rol
*/
export async function getAllWorkspacesByUserId(user_id) {
    const memberships = await member_repository.getAllWorkspaceByUserId(user_id)

    if (memberships.length === 0) {
        return []
    }

    const workspace_ids = memberships.map(membership => membership.workspace_id)
    const workspace_memberships = await member_repository.getMembershipsByWorkspaceIds(workspace_ids)

    // Agrupamos las membresias por workspace para no consultar la base una vez por cada uno
    const members_by_workspace = new Map()
    for (const membership of workspace_memberships) {
        const workspace_key = String(membership.workspace_id)

        if (!members_by_workspace.has(workspace_key)) {
            members_by_workspace.set(workspace_key, [])
        }

        members_by_workspace.get(workspace_key).push({
            member_id: membership.member_id,
            nombre: membership.member_nombre,
            rol: membership.member_rol
        })
    }

    return memberships.map(
        membership => {
            return {
                ...membership,
                miembros: members_by_workspace.get(String(membership.workspace_id)) ?? []
            }
        }
    )
}

/*
Crear espacio de trabajo y la membresia del creador como 'owner'
*/
export async function createWorkspace(user_id, { name, description }) {
    const workspace_created = await workspace_repository.createWorkspace(name, description)
    const owner_membership = await member_repository.create(
        user_id,
        workspace_created._id,
        'owner'
    )

    return {
        workspace_created,
        owner_membership
    }
}

/*
El middleware ya valido que el workspace exista y que el usuario sea miembro,
por eso el servicio solo devuelve el workspace que quedo guardado en la request.
*/
export function getWorkspaceDetails(workspace) {
    return workspace
}

/*
Actualizar nombre y descripcion de un espacio de trabajo
*/
export async function updateWorkspace(workspace_id, { name, description }) {
    if (!name || !description) {
        throw new ServerError("name y description son campos requeridos", 400)
    }

    return await workspace_repository.updateById(workspace_id, { nombre: name, description })
}

/*
Eliminar un espacio de trabajo y todas sus membresias
*/
export async function deleteWorkspace(workspace) {
    await workspace_repository.deleteById(workspace._id)
    await member_repository.deleteAllMembershipsByWorkspaceId(workspace._id)
}

/*
Obtener los miembros de un espacio de trabajo con su nombre y rol.
El middleware ya valido que el workspace exista y que quien consulta sea miembro.
*/
const ROLE_ORDER = { owner: 0, admin: 1, user: 2 }

export async function getWorkspaceMembers(workspace_id) {
    const memberships = await member_repository.getAllMembershipsByWorkspaceId(workspace_id)

    return memberships
        .map(
            membership => {
                return {
                    member_id: membership.member_id,
                    nombre: membership.member_nombre,
                    email: membership.member_email,
                    rol: membership.member_rol
                }
            }
        )
        .sort(
            (member_a, member_b) => {
                const role_difference =
                    (ROLE_ORDER[member_a.rol] ?? 99) - (ROLE_ORDER[member_b.rol] ?? 99)

                if (role_difference !== 0) {
                    return role_difference
                }

                return String(member_a.nombre ?? '').localeCompare(String(member_b.nombre ?? ''))
            }
        )
}
