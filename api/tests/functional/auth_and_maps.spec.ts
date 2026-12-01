import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'

type Client = ApiClient

async function register(client: Client, overrides: Partial<typeof account> = {}) {
  const response = await client.post('/api/signup').json({ ...account, ...overrides })
  const body = response.body() as { data: { token: string } }
  return body.data.token
}

const account = {
  username: 'prueba1',
  fullName: 'Ana Prueba',
  email: 'ana@example.com',
  password: 'Clave12345',
  passwordConfirmation: 'Clave12345',
}

test.group('Autenticación', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('POST /api/signup crea la cuenta y devuelve { data: { token, user } }', async ({
    client,
    assert,
  }) => {
    const response = await client.post('/api/signup').json(account)

    response.assertStatus(200)
    assert.isString(response.body().data.token)
    assert.equal(response.body().data.user.email, account.email)
    assert.notProperty(response.body().data.user, 'password')
  })

  test('POST /api/signup rechaza un correo repetido', async ({ client }) => {
    await client.post('/api/signup').json(account)
    const response = await client.post('/api/signup').json({ ...account, username: 'otra_persona' })

    response.assertStatus(422)
  })

  test('POST /api/login acepta credenciales válidas y rechaza las incorrectas', async ({
    client,
    assert,
  }) => {
    await client.post('/api/signup').json(account)

    const ok = await client.post('/api/login').json({
      email: account.email,
      password: account.password,
    })
    ok.assertStatus(200)
    assert.isString(ok.body().data.token)

    const bad = await client
      .post('/api/login')
      .json({ email: account.email, password: 'incorrecta' })
    bad.assertStatus(400)
  })
})

test.group('Mapas mentales', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('exige token para listar y crear mapas', async ({ client }) => {
    const list = await client.get('/api/maps')
    list.assertStatus(401)
    const create = await client.post('/api/maps').json({ title: 'x' })
    create.assertStatus(401)
  })

  test('crea un mapa y solo lo lista su propietario', async ({ client, assert }) => {
    const token = await register(client)

    const created = await client
      .post('/api/maps')
      .header('Authorization', `Bearer ${token}`)
      .json({ title: 'Plan de estudio' })
    created.assertStatus(201)

    const list = await client.get('/api/maps').header('Authorization', `Bearer ${token}`)
    list.assertStatus(200)
    const maps = list.body() as Array<{ title: string }>
    assert.lengthOf(maps, 1)
    assert.equal(maps[0].title, 'Plan de estudio')

    const otherToken = await register(client, {
      username: 'otra_persona',
      email: 'otra@example.com',
    })
    const otherList = await client.get('/api/maps').header('Authorization', `Bearer ${otherToken}`)
    assert.lengthOf(otherList.body() as unknown[], 0)
  })

  test('GET /api/maps/:id devuelve 404 para un id inválido o inexistente', async ({ client }) => {
    const token = await register(client)
    const auth = { Authorization: `Bearer ${token}` }

    const invalid = await client.get('/api/maps/no-es-un-uuid').headers(auth)
    invalid.assertStatus(404)
    const missing = await client.get('/api/maps/3f2b8c1e-5a4d-4e7f-9b2a-1c6d8e0f4a21').headers(auth)
    missing.assertStatus(404)
  })
})
