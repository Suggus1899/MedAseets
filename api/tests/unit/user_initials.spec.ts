import { test } from '@japa/runner'
import User from '#models/user'

function userWith(fullName: string | null, email = 'ana@example.com') {
  const user = new User()
  user.fullName = fullName
  user.email = email
  return user
}

test.group('User.initials', () => {
  test('usa la primera y la última palabra del nombre', ({ assert }) => {
    assert.equal(userWith('Gustavo José Colina').initials, 'GC')
    assert.equal(userWith('Ana  Prueba').initials, 'AP')
  })

  test('con un solo nombre usa sus dos primeras letras', ({ assert }) => {
    assert.equal(userWith('Gustavo').initials, 'GU')
  })

  test('sin nombre usa la parte local del correo, no el dominio', ({ assert }) => {
    assert.equal(userWith(null, 'maria@example.com').initials, 'MA')
  })
})
