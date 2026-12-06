


function errorHandlerMiddleware (error, request, response, next) {


if(error.status){
        return response.status(error.status).send(
            {
                oK: false,
                status: error.status,
                message: error.message
            }
        )
    }



    else{
        console.log('[Middleware de error]:', error)
        return response.status(500).send(
            {
                oK: false,
                status: 500,
                message: 'Internal sever error'
            }
        )
    }
}


export default errorHandlerMiddleware