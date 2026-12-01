import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
const GoogleAuthController = () => import('#controllers/google_auths_controller')
const MindMapsController = () => import('#controllers/mind_maps_controller')
const AccessTokensController = () => import('#controllers/access_tokens_controller')
const NewAccountController = () => import('#controllers/new_account_controller')
const ProfileController = () => import('#controllers/profile_controller')

router
  .group(() => {
    router.post('/signup', [NewAccountController, 'store'])
    router.post('/login', [AccessTokensController, 'store'])

    router.get('/google/redirect', [GoogleAuthController, 'redirect'])
    router.get('/google/callback', [GoogleAuthController, 'callback'])

    router
      .group(() => {
        router.get('/me', [ProfileController, 'show'])
        router.post('/logout', [AccessTokensController, 'destroy'])
        router.post('/maps', [MindMapsController, 'store'])
        router.get('/maps', [MindMapsController, 'index'])
        router.get('/maps/:id', [MindMapsController, 'show'])
        router.put('/maps/:id', [MindMapsController, 'update'])
        router.delete('/maps/:id', [MindMapsController, 'destroy'])
      })
      .use(middleware.auth())
  })
  .prefix('api')
