import connectMongoDB from "./config/mongo.config.js";

import express from 'express'
import errorHandlerMiddleware from "./middleware/error.middleware.js";
import queryLoggerMiddleware from "./middleware/query-logger.middleware.js";
import auth_router from "./routes/auth.router.js";
import user_router from "./routes/user.router.js";
import workspace_router from "./routes/workspace.router.js";
import cors from "cors"
import swaggerUi from "swagger-ui-express";
import swagger_spec from "./docs/swagger.js";
import ENVIRONMENT from "./config/environment.config.js";


const PORT = ENVIRONMENT.PORT
const app = express()


/*
Logger de consultas: registra IP, URL, endpoint, metodo, status, tiempo de
ejecucion y, si la consulta esta autenticada, el user_id. Nunca guarda el body.
Se monta primero para medir el tiempo desde que llega la consulta.
*/
app.use(express.json())

app.use(queryLoggerMiddleware)

app.use(cors())



/*
Documentacion de la API (Swagger UI).
Se monta antes del middleware de conexion a MongoDB para que la
documentacion siga disponible aunque la base de datos no responda.
*/
app.get('/api/docs.json', (request, response) => {
    return response.status(200).json(swagger_spec)
})

app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(swagger_spec, {
        customSiteTitle: 'Slack UTN API',
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true
        }
    })
)



app.use(async (req, res, next) => {
    try {
        await connectMongoDB();
        console.log("CONEXIÓN EXITOSA A MONGODB");
        next();
    } catch (error) {
        console.error("Error conectando MongoDB:", error);

        res.status(503).json({
            message: "No se pudo conectar a la base de datos"
        });
    }
});



app.use('/api/auth', auth_router)
app.use('/api/users', user_router)
app.use('/api/workspaces', workspace_router)




app.use(
    errorHandlerMiddleware
)


app.listen(
    PORT,
    () => {
        console.log(
            `El servidor se esta escuchando correctamente en http://localhost:${PORT}`
        )
    }
)

export default app 