/*
Configuracion de la documentacion OpenAPI.

- Los paths y las operaciones se documentan con anotaciones `@openapi` en
  src/routes/*.js (swagger-jsdoc las lee en runtime).
- Los schemas, respuestas y parametros reutilizables viven aca, en `components`,
  para no repetirlos en cada endpoint.

La UI se monta en /api/docs y el spec en JSON en /api/docs.json (ver src/main.js).
*/

import { fileURLToPath } from 'node:url'
import path from 'node:path'
import swaggerJsdoc from 'swagger-jsdoc'
import ENVIRONMENT from '../config/environment.config.js'

const docs_directory = path.dirname(fileURLToPath(import.meta.url))

/*
Ruta absoluta a los routers. Se normaliza a '/' porque glob interpreta la
barra invertida de Windows como caracter de escape.
*/
const routes_glob = path
    .join(docs_directory, '..', 'routes', '*.js')
    .split(path.sep)
    .join('/')

/*
Servidores que muestra Swagger UI.
'/' resuelve contra el mismo host que sirve la documentacion (sirve igual en
localhost y en Vercel). URL_BACKEND se agrega como alternativa explicita.
*/
const servers = [
    {
        url: '/',
        description: 'Mismo host que sirve la documentacion (recomendado)'
    }
]

if (ENVIRONMENT.URL_BACKEND) {
    servers.push({
        url: ENVIRONMENT.URL_BACKEND,
        description: 'Servidor configurado en URL_BACKEND'
    })
}

function error_example(status, message) {
    return {
        ok: false,
        status,
        message
    }
}

/*
Respuesta JSON de error reutilizable. `examples` es opcional y permite mostrar
todos los mensajes posibles de un mismo codigo de estado.
*/
function error_response(description, examples) {
    const content = {
        schema: { $ref: '#/components/schemas/ErrorResponse' }
    }

    if (examples) {
        content.examples = examples
    }

    return {
        description,
        content: {
            'application/json': content
        }
    }
}

const bad_request_auth_header = error_response(
    'Header de autenticacion ausente o mal formado. El endpoint responde 400 (no 401) en estos casos.',
    {
        header_ausente: {
            summary: 'Falta el header Authorization',
            value: error_example(400, 'Auth header is requered')
        },
        header_mal_formado: {
            summary: 'El header no tiene el formato "Bearer <token>"',
            value: error_example(400, 'Auth header is malformed')
        }
    }
)

const swagger_definition = {
    openapi: '3.0.0',

    info: {
        title: 'Slack UTN API',
        version: '1.0.0',
        description: [
            'API REST del proyecto **Slack UTN** (clon de Slack) para la materia Backend 2026.',
            '',
            '### Autenticacion',
            'Los endpoints de `/api/workspaces` requieren el header',
            '`Authorization: Bearer <auth_token>`. El token se obtiene en `POST /api/auth/login`.',
            '',
            '### Formato de las respuestas',
            'Exito:',
            '```json',
            '{ "ok": true, "status": 200, "message": "...", "data": { } }',
            '```',
            'Error:',
            '```json',
            '{ "ok": false, "status": 400, "message": "..." }',
            '```',
            'Excepcion: si falla la conexion a MongoDB, el servidor responde `503` con',
            '`{ "message": "No se pudo conectar a la base de datos" }` (sin `ok` ni `status`).',
            '',
            '### Convenciones',
            '- Los identificadores (`_id`, `workspace_id`, `member_id`) son ObjectId de MongoDB en formato string.',
            '- Las fechas son ISO 8601 (`fecha_creacion`, `workspace_fecha_creacion`).',
            '- Los documentos de Mongoose incluyen la version key `__v`.',
            '',
            '### Errores globales',
            '- `500`: error no controlado (el mensaje puede variar segun la capa que lo origine).',
            '- `503`: no se pudo conectar a MongoDB.',
            '',
            '### Notas de implementacion',
            '- `GET /api/users` y `GET /api/users/{user_id}` son publicos y devuelven el hash de `password`.',
            '- `GET /api/users/{user_id}` con un ObjectId malformado responde `500` (CastError de Mongoose), no `404`.',
            '- `POST /api/workspaces` sin `name` responde `500` (validacion de Mongoose), no `400`.',
            '- `PUT /api/workspaces/{workspace_id}` responde con `data: {}` porque el repositorio no retorna el documento actualizado.',
            '- La membresia del `owner` se crea con `activo: false` (el repositorio escribe `active`, propiedad que el schema ignora).',
            '- Las rutas no definidas devuelven el `404` HTML por defecto de Express.'
        ].join('\n')
    },

    servers,

    tags: [
        {
            name: 'Autenticacion',
            description: 'Registro, login, verificacion de email y recuperacion de contrasena.'
        },
        {
            name: 'Usuarios',
            description: 'Listado y detalle de usuarios. Endpoints publicos de uso didactico.'
        },
        {
            name: 'Espacios de trabajo',
            description: 'CRUD de workspaces y consulta de miembros. Requieren JWT y membresia.'
        }
    ],

    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'JWT devuelto por POST /api/auth/login en data.auth_token.'
            }
        },

        parameters: {
            WorkspaceId: {
                name: 'workspace_id',
                in: 'path',
                required: true,
                description: 'ObjectId del espacio de trabajo.',
                schema: {
                    type: 'string',
                    example: '6aabff9a190ff6061955c889'
                }
            },
            UserId: {
                name: 'user_id',
                in: 'path',
                required: true,
                description: 'ObjectId del usuario.',
                schema: {
                    type: 'string',
                    example: '6aabff9a190ff6061955c889'
                }
            },
            Email: {
                name: 'email',
                in: 'path',
                required: true,
                description: 'Email del usuario. Debe ir URL-encoded (por ejemplo, %40 en lugar de @).',
                schema: {
                    type: 'string',
                    format: 'email',
                    example: 'maria@mail.com'
                }
            },
            VerifyEmailTokenPath: {
                name: 'verify_email_token',
                in: 'path',
                required: true,
                description: 'Token de verificacion incluido en links viejos del correo.',
                schema: {
                    type: 'string',
                    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                }
            },
            VerificationTokenQuery: {
                name: 'verification_token',
                in: 'query',
                required: true,
                description: 'JWT de verificacion de email (expira a los 7 dias).',
                schema: {
                    type: 'string',
                    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                }
            }
        },

        schemas: {
            ErrorResponse: {
                type: 'object',
                required: ['ok', 'status', 'message'],
                properties: {
                    ok: { type: 'boolean', example: false },
                    status: { type: 'integer', example: 400 },
                    message: { type: 'string', example: 'Email is incorrect' }
                }
            },

            DatabaseErrorResponse: {
                type: 'object',
                required: ['message'],
                properties: {
                    message: {
                        type: 'string',
                        example: 'No se pudo conectar a la base de datos'
                    }
                }
            },

            User: {
                type: 'object',
                description: 'Documento de la coleccion Usuario tal como lo devuelve la API.',
                properties: {
                    _id: { type: 'string', example: '6aabff9a190ff6061955c889' },
                    nombre: { type: 'string', example: 'maria' },
                    email: { type: 'string', format: 'email', example: 'maria@mail.com' },
                    password: {
                        type: 'string',
                        description: 'Hash bcrypt de la contrasena. La API lo devuelve en los endpoints publicos de usuarios.',
                        example: '$2b$10$Q2h0m6o3k5o0d6m8m1q3eO7Xk8m2s9c4p1r6t3v5w8x0y2z4a6b8c'
                    },
                    fecha_creacion: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-09-17T14:56:26.249Z'
                    },
                    activo: { type: 'boolean', example: true },
                    email_verificado: { type: 'boolean', example: false },
                    __v: { type: 'integer', example: 0 }
                }
            },

            Workspace: {
                type: 'object',
                description: 'Documento de la coleccion EspacioTrabajo.',
                properties: {
                    _id: { type: 'string', example: '6aabff9a190ff6061955c889' },
                    nombre: { type: 'string', maxLength: 30, example: 'Equipo Backend' },
                    description: { type: 'string', maxLength: 1000, example: 'Espacio del equipo de backend' },
                    fecha_creacion: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-09-17T14:56:26.249Z'
                    },
                    __v: { type: 'integer', example: 0 }
                }
            },

            Membership: {
                type: 'object',
                description: 'Documento de la coleccion Miembro (membresia usuario-workspace).',
                properties: {
                    _id: { type: 'string', example: '6aabff9a190ff6061955c88a' },
                    fk_id_usuario: { type: 'string', example: '6aabff9a190ff6061955c889' },
                    fk_id_espacio_trabajo: { type: 'string', example: '6aabff9a190ff6061955c88b' },
                    rol: {
                        type: 'string',
                        enum: ['user', 'admin', 'owner'],
                        example: 'owner'
                    },
                    fecha_creacion: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-09-17T14:56:26.249Z'
                    },
                    activo: {
                        type: 'boolean',
                        description: 'Por un bug conocido, la membresia creada con el workspace queda en false.',
                        example: false
                    },
                    __v: { type: 'integer', example: 0 }
                }
            },

            WorkspaceMemberSummary: {
                type: 'object',
                description: 'Miembro resumido que se incluye dentro de cada workspace del listado.',
                properties: {
                    member_id: { type: 'string', example: '6aabff9a190ff6061955c88a' },
                    nombre: { type: 'string', nullable: true, example: 'maria' },
                    rol: { type: 'string', enum: ['user', 'admin', 'owner'], example: 'owner' }
                }
            },

            WorkspaceSummary: {
                type: 'object',
                description: 'Workspace asociado al usuario autenticado, con la membresia y sus miembros.',
                properties: {
                    member_id: { type: 'string', example: '6aabff9a190ff6061955c88a' },
                    member_rol: { type: 'string', enum: ['user', 'admin', 'owner'], example: 'owner' },
                    workspace_id: { type: 'string', example: '6aabff9a190ff6061955c88b' },
                    workspace_nombre: { type: 'string', example: 'Equipo Backend' },
                    workspace_fecha_creacion: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-09-17T14:56:26.249Z'
                    },
                    miembros: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/WorkspaceMemberSummary' }
                    }
                }
            },

            WorkspaceMemberItem: {
                type: 'object',
                description: 'Miembro del workspace devuelto por GET /api/workspaces/{workspace_id}/members.',
                properties: {
                    member_id: { type: 'string', example: '6aabff9a190ff6061955c88a' },
                    nombre: { type: 'string', nullable: true, example: 'maria' },
                    email: { type: 'string', format: 'email', nullable: true, example: 'maria@mail.com' },
                    rol: { type: 'string', enum: ['user', 'admin', 'owner'], example: 'owner' }
                }
            },

            RegisterRequest: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                    username: {
                        type: 'string',
                        description: 'Nombre del usuario. Se guarda en la propiedad `nombre`.',
                        example: 'maria'
                    },
                    email: { type: 'string', format: 'email', example: 'maria@mail.com' },
                    password: {
                        type: 'string',
                        format: 'password',
                        description: 'Sin minimo en el registro; se guarda hasheada con bcrypt.',
                        example: 'secreto123'
                    }
                }
            },

            LoginRequest: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'maria@mail.com' },
                    password: { type: 'string', format: 'password', example: 'secreto123' }
                }
            },

            ForgotPasswordRequest: {
                type: 'object',
                required: ['email'],
                properties: {
                    email: {
                        type: 'string',
                        format: 'email',
                        description: 'Si falta o es invalido, la API responde igual 200 con el mensaje generico.',
                        example: 'maria@mail.com'
                    }
                }
            },

            ResetPasswordRequest: {
                type: 'object',
                required: ['reset_token', 'password'],
                properties: {
                    reset_token: {
                        type: 'string',
                        description: 'JWT recibido por correo. Expira en 1 hora y es de un solo uso.',
                        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                    },
                    password: {
                        type: 'string',
                        format: 'password',
                        minLength: 8,
                        description: 'Nueva contrasena. Minimo 8 caracteres.',
                        example: 'nuevaClave123'
                    }
                }
            },

            CreateWorkspaceRequest: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: {
                        type: 'string',
                        maxLength: 30,
                        description: 'Se guarda en `nombre`. Obligatorio para el schema de Mongoose.',
                        example: 'Equipo Backend'
                    },
                    description: {
                        type: 'string',
                        maxLength: 1000,
                        example: 'Espacio del equipo de backend'
                    }
                }
            },

            UpdateWorkspaceRequest: {
                type: 'object',
                required: ['name', 'description'],
                properties: {
                    name: { type: 'string', maxLength: 30, example: 'Equipo Backend' },
                    description: { type: 'string', maxLength: 1000, example: 'Nueva descripcion' }
                }
            },

            MessageResponse: {
                type: 'object',
                required: ['ok', 'status', 'message'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Operacion exitosa' }
                }
            },

            RegisterResponse: {
                type: 'object',
                required: ['ok', 'status', 'message'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 201 },
                    message: { type: 'string', example: 'User registered successfully' }
                }
            },

            LoginResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'You have logged in successfully' },
                    data: {
                        type: 'object',
                        required: ['auth_token'],
                        properties: {
                            auth_token: {
                                type: 'string',
                                description: 'JWT de sesion. Hoy no tiene expiracion.',
                                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                            }
                        }
                    }
                }
            },

            UsersListResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Get users list' },
                    data: {
                        type: 'object',
                        required: ['users'],
                        properties: {
                            users: {
                                type: 'array',
                                items: { $ref: '#/components/schemas/User' }
                            }
                        }
                    }
                }
            },

            UserDetailResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Get user details successfully' },
                    data: {
                        type: 'object',
                        required: ['user'],
                        properties: {
                            user: { $ref: '#/components/schemas/User' }
                        }
                    }
                }
            },

            WorkspaceListResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Obtenidos todos los datos' },
                    data: {
                        type: 'object',
                        required: ['workspaces'],
                        properties: {
                            workspaces: {
                                type: 'array',
                                items: { $ref: '#/components/schemas/WorkspaceSummary' }
                            }
                        }
                    }
                }
            },

            WorkspaceCreateResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 201 },
                    message: { type: 'string', example: 'Por ahora todo bien' },
                    data: {
                        type: 'object',
                        required: ['workspace_created', 'owner_membership'],
                        properties: {
                            workspace_created: { $ref: '#/components/schemas/Workspace' },
                            owner_membership: { $ref: '#/components/schemas/Membership' }
                        }
                    }
                }
            },

            WorkspaceDetailResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Workspace obtenido correctamente' },
                    data: {
                        type: 'object',
                        required: ['workspace_selected'],
                        properties: {
                            workspace_selected: { $ref: '#/components/schemas/Workspace' }
                        }
                    }
                }
            },

            WorkspaceUpdateResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Workspace actualizado correctamente' },
                    data: {
                        type: 'object',
                        description: 'Hoy llega vacio: el repositorio no retorna el documento actualizado.',
                        example: {}
                    }
                }
            },

            WorkspaceDeleteResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Workspace eliminado correctamente' },
                    data: {
                        type: 'object',
                        required: ['workspace_deleted'],
                        properties: {
                            workspace_deleted: { $ref: '#/components/schemas/Workspace' }
                        }
                    }
                }
            },

            WorkspaceMembersResponse: {
                type: 'object',
                required: ['ok', 'status', 'message', 'data'],
                properties: {
                    ok: { type: 'boolean', example: true },
                    status: { type: 'integer', example: 200 },
                    message: { type: 'string', example: 'Miembros obtenidos correctamente' },
                    data: {
                        type: 'object',
                        required: ['miembros'],
                        properties: {
                            miembros: {
                                type: 'array',
                                items: { $ref: '#/components/schemas/WorkspaceMemberItem' }
                            }
                        }
                    }
                }
            }
        },

        responses: {
            BadRequestAuthHeader: bad_request_auth_header,

            BadRequestRegister: error_response(
                'Datos faltantes, email con formato invalido o email ya registrado.',
                {
                    campos_faltantes: {
                        summary: 'Falta username, email o password',
                        value: error_example(400, 'Email, password and username is required')
                    },
                    email_invalido: {
                        summary: 'El email no cumple el formato esperado',
                        value: error_example(400, 'Email is incorrect')
                    },
                    email_ya_usado: {
                        summary: 'Ya existe una cuenta con ese email',
                        value: error_example(400, 'Email is already used')
                    }
                }
            ),

            BadRequestLogin: error_response(
                'Datos faltantes o email con formato invalido.',
                {
                    campos_faltantes: {
                        summary: 'Falta email o password',
                        value: error_example(400, 'Email and password are required')
                    },
                    email_invalido: {
                        summary: 'El email no cumple el formato esperado',
                        value: error_example(400, 'Email is incorrect')
                    }
                }
            ),

            BadRequestVerifyEmail: error_response(
                'Token ausente, invalido/expirado o email ya verificado.',
                {
                    token_requerido: {
                        summary: 'No se envio verification_token',
                        value: error_example(400, 'El token de verificacion es requerido')
                    },
                    token_invalido: {
                        summary: 'Token invalido o expirado',
                        value: error_example(400, 'El token de verificacion es invalido o expiro')
                    },
                    ya_verificado: {
                        summary: 'El email ya estaba verificado',
                        value: error_example(400, 'Ya estas verificado')
                    }
                }
            ),

            BadRequestResetPassword: error_response(
                'Token o contrasena faltantes, contrasena corta o token invalido/expirado/ya usado.',
                {
                    token_requerido: {
                        summary: 'No se envio reset_token',
                        value: error_example(400, 'El token de restablecimiento es requerido')
                    },
                    password_requerida: {
                        summary: 'No se envio la nueva contrasena',
                        value: error_example(400, 'La nueva contraseña es requerida')
                    },
                    password_corta: {
                        summary: 'La contrasena tiene menos de 8 caracteres',
                        value: error_example(400, 'La nueva contraseña debe tener al menos 8 caracteres')
                    },
                    token_invalido: {
                        summary: 'Token invalido o expirado',
                        value: error_example(400, 'El token de restablecimiento es invalido o expiro')
                    },
                    usuario_inexistente: {
                        summary: 'El email del token ya no existe',
                        value: error_example(400, 'El token de restablecimiento es invalido o expiro')
                    },
                    token_usado: {
                        summary: 'El token ya fue utilizado',
                        value: error_example(400, 'El token de restablecimiento ya fue utilizado o es invalido')
                    }
                }
            ),

            BadRequestWorkspaceFields: error_response(
                'Faltan name o description en el body.',
                {
                    campos_faltantes: {
                        summary: 'name y description son obligatorios',
                        value: error_example(400, 'name y description son campos requeridos')
                    }
                }
            ),

            UnauthorizedInvalidToken: error_response(
                'El JWT es invalido, esta expirado o fue firmado con otra clave.',
                {
                    token_invalido: {
                        summary: 'Token invalido',
                        value: error_example(401, 'Auth token is invalid!')
                    }
                }
            ),

            ForbiddenEmailNotVerified: error_response(
                'La cuenta existe pero el email no esta verificado.',
                {
                    email_no_verificado: {
                        summary: 'Email no verificado',
                        value: error_example(403, 'Email no verificado')
                    }
                }
            ),

            ForbiddenNotMember: error_response(
                'El usuario autenticado no pertenece al workspace.',
                {
                    no_es_miembro: {
                        summary: 'Sin membresia en el workspace',
                        value: error_example(403, 'No eres miembro de este espacio de trabajo')
                    }
                }
            ),

            ForbiddenInsufficientRole: error_response(
                'El rol de la membresia no esta entre los permitidos para la operacion.',
                {
                    rol_insuficiente: {
                        summary: 'Rol insuficiente',
                        value: error_example(403, 'No tienes permisos suficientes para hacer esta operacion')
                    }
                }
            ),

            ForbiddenUserDeactivated: error_response(
                'La cuenta existe pero esta desactivada.',
                {
                    usuario_desactivado: {
                        summary: 'Usuario desactivado',
                        value: error_example(403, 'Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error')
                    }
                }
            ),

            NotFoundUser: error_response(
                'No existe un usuario con ese _id.',
                {
                    usuario_inexistente: {
                        summary: 'Usuario no encontrado',
                        value: error_example(404, 'User not found')
                    }
                }
            ),

            NotFoundWorkspace: error_response(
                'No existe un workspace con ese _id.',
                {
                    workspace_inexistente: {
                        summary: 'Workspace no encontrado',
                        value: error_example(404, 'Workspace no encontrado')
                    }
                }
            ),

            InternalError: error_response(
                'Error no controlado. El mensaje exacto puede variar segun la capa que lo origine.',
                {
                    error_generico: {
                        summary: 'Error inesperado',
                        value: error_example(500, 'Internal sever error')
                    }
                }
            ),

            ServiceUnavailable: {
                description: 'No se pudo conectar a MongoDB. La respuesta no incluye los campos `ok` ni `status`.',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/DatabaseErrorResponse' },
                        examples: {
                            base_de_datos_caida: {
                                summary: 'Fallo de conexion',
                                value: { message: 'No se pudo conectar a la base de datos' }
                            }
                        }
                    }
                }
            },

            RedirectToFrontend: {
                description: 'Redirige al frontend. No tiene body; el destino viaja en el header Location.',
                headers: {
                    Location: {
                        description: 'URL del frontend con el token como query param.',
                        schema: {
                            type: 'string',
                            format: 'uri',
                            example: 'http://localhost:5173/verify-email?verification_token=eyJhbGciOi...'
                        }
                    }
                }
            }
        }
    }
}

const swagger_spec = swaggerJsdoc({
    definition: swagger_definition,
    apis: [routes_glob],
    failOnErrors: true
})

export default swagger_spec
