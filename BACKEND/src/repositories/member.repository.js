import Member from "../models/members.model.js"

class MemberRepository {
    async create(userId, workspaceId, role) {
        return await Member.create({
            fk_id_usuario: userId,
            fk_id_espacio_trabajo: workspaceId,
            rol: role,
            active: true
        })
    }

    async deleteById(memberId) {
        const result = await Member.findByIdAndDelete(memberId)
        console.log(result)
    }

    async updateRoleById(memberId, role) {
        const result = await Member.findByIdAndUpdate(memberId, { rol: role })
        console.log(result)
    }


    /* 
    formato: 
        {
            member_id,
            member_role,
            workspace_id,
            workspace_name
            workspace_fecha_creacion
        }

    */
    async getAllWorkspaceByUserId (user_id){
        //Traer todas las membresias de un usuario
        const result = await Member
        .find({fk_id_usuario: user_id})
        .select('rol fecha_creacion fk_id_espacio_trabajo')
        .populate(
            'fk_id_espacio_trabajo',
            'nombre fecha_creacion'
        )

        return result
        .filter(
            //Una membresia puede apuntar a un workspace eliminado: la ignoramos
            membership => membership.fk_id_espacio_trabajo
        )
        .map(
            membership => {
                return {
                    member_id: membership._id,
                    member_rol: membership.rol,
                    workspace_id: membership.fk_id_espacio_trabajo._id,
                    workspace_nombre: membership.fk_id_espacio_trabajo.nombre,
                    workspace_fecha_creacion: membership.fk_id_espacio_trabajo.fecha_creacion
                }
            }
        )
    }

    /* 
    Traer todas las membresias de varios espacios de trabajo en una sola consulta
    (se usa para armar la lista de workspaces con sus miembros)

    formato:
        {
            member_id,
            member_nombre,
            member_rol,
            workspace_id
        }
    */
    async getMembershipsByWorkspaceIds(workspace_ids) {
        const result = await Member
            .find({ fk_id_espacio_trabajo: { $in: workspace_ids } })
            .select('rol fk_id_usuario fk_id_espacio_trabajo')
            .populate('fk_id_usuario', 'nombre email')

        return result.map(
            membership => {
                return {
                    member_id: membership._id,
                    member_nombre: membership.fk_id_usuario?.nombre ?? null,
                    member_email: membership.fk_id_usuario?.email ?? null,
                    member_rol: membership.rol,
                    workspace_id: membership.fk_id_espacio_trabajo
                }
            }
        )
    }

    //Traer todos miembros de un espacio de trabajo
    async getAllMembershipsByWorkspaceId(workspace_id){
        const result = await Member
        .find({fk_id_espacio_trabajo: workspace_id})
        .select('rol fk_id_usuario fecha_creacion')
        .populate('fk_id_usuario', 'nombre email')

        return result.map(
            membership => {
                return {
                    member_id: membership._id,
                    member_nombre: membership.fk_id_usuario?.nombre ?? null,
                    member_email: membership.fk_id_usuario?.email ?? null,
                    member_rol: membership.rol,
                    member_fecha_creacion: membership.fecha_creacion
                }
            }
        )
    }

    async getMembershipByUserAndWorkspace (user_id, workspace_id){
        return await Member.findOne({fk_id_usuario:user_id, fk_id_espacio_trabajo: workspace_id })
    }


    //Borrar las membresias de un espacio de trabajo
    async deleteAllMembershipsByWorkspaceId(workspace_id){
        await Member.deleteMany({fk_id_espacio_trabajo: workspace_id})
    }
}
const member_repository = new MemberRepository()
export default member_repository