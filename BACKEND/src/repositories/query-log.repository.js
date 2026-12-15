import QueryLog from "../models/query-log.model.js"

class QueryLogRepository {
    async create({
        ip,
        url,
        endpoint,
        metodo,
        fecha_consulta,
        user_id,
        workspace_id,
        status,
        duracion_ms,
        body_encriptado
    }) {
        return await QueryLog.create({
            ip,
            url,
            endpoint,
            metodo,
            fecha_consulta,
            status,
            duracion_ms,
            body_encriptado: body_encriptado ?? null,
            fk_id_usuario: user_id ?? null,
            fk_id_workspace: workspace_id ?? null
        })
    }
}

const query_log_repository = new QueryLogRepository()

export default query_log_repository
