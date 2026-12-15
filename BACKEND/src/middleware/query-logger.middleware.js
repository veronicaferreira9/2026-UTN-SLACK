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