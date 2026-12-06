import user_repository from "./repositories/user.repository.js"
import { generateHash } from "./utils/bcrypt.util.js"
import connectMongoDB from "./config/mongo.config.js"

await connectMongoDB()

const email = "veronicaferreira413@gmail.com"
const nueva_password = "FLORIDA"

const user = await user_repository.getByEmail(email)

if (!user) {
    console.log("Usuario no encontrado")
} else {
    const password_hash = await generateHash(nueva_password)

    await user_repository.updateById(
        user._id,
        { password: password_hash }
    )

    console.log("Contraseña actualizada correctamente")
}

process.exit()