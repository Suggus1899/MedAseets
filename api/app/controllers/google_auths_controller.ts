import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import env from '#start/env'

export default class GoogleAuthController {
  async redirect({ ally }: HttpContext) {
    return ally.use('google').redirect()
  }
  async callback({ ally, response }: HttpContext) {
    const google = ally.use('google')

    if (google.accessDenied()) return response.badRequest('Acceso denegado')
    if (google.stateMisMatch()) return response.badRequest('Estado no coincide')
    if (google.hasError()) return response.badRequest(google.getError())

    const googleUser = await google.user()
    const user = await User.firstOrCreate(
      {
        email: googleUser.email,
      },
      {
        fullName: googleUser.name,
        googleId: googleUser.id,
        avatarUrl: googleUser.avatarUrl,
      }
    )
    const token = await User.accessTokens.create(user)
    const frontendUrl = env.get('FRONTEND_URL', 'http://localhost:5173').replace(/\/+$/, '')
    const params = new URLSearchParams({
      token: token.value!.release(),
      name: user.fullName || 'Usuario',
    })
    return response.redirect(`${frontendUrl}/auth/callback#${params.toString()}`)
  }
}
