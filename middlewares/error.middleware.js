const errorMiddleware = (err, req, res, next) => {
    try {
        // Clone the error object to avoid mutating it
        let error = { ... err}

        error.message= err.message
        
        // Log the error (use .error to make it red)
        console.error(err);

        // see if the error is: Mongoose bad objectId (common in mongoDB)
        if(err.name === "CastError") {
            const message = 'Resourse not found'

            error = new Error(message)
            error.statusCode = 404
        }

        //M Mongoose duplicate key
        if(err.code === 11000) {
            const message = 'Duplicate field value entered'

            error = new Error(message)
            error.statusCode = 400
        }

        // Mongoose validation error
        if(err.name === "ValidationError") {
            const message = Object.values(err.errors).map(value => value.message)

            error = new Error(message.join(', '))
            error.statusCode = 400
        }

        res.status = (error.statusCode || 500).json({ success:false, error:error.message || 'Server Error'})
    } catch (error) {
        next(error)
    }
}

export default errorMiddleware