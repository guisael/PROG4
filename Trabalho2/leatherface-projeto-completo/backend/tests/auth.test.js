const request = require('supertest');
const app = require('../src/app');

function randomUser() {
  const suffix = Math.random().toString(36).slice(2, 10);
  return { username: `user_${suffix}`, password: 'senha123' };
}

describe('Autenticação (JWT)', () => {
  test('deve registrar um novo usuário com sucesso', async () => {
    const payload = randomUser();
    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe(payload.username);
    expect(res.body.user.password_hash).toBeUndefined(); // nunca deve vazar o hash
  });

  test('não deve permitir registro duplicado do mesmo usuário', async () => {
    const payload = randomUser();
    await request(app).post('/api/auth/register').send(payload);
    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(409);
  });

  test('não deve registrar usuário com senha curta', async () => {
    const payload = { username: randomUser().username, password: '123' };
    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(400);
  });

  test('deve autenticar um usuário existente e retornar token', async () => {
    const payload = randomUser();
    await request(app).post('/api/auth/register').send(payload);

    const res = await request(app).post('/api/auth/login').send(payload);

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('não deve autenticar com senha incorreta', async () => {
    const payload = randomUser();
    await request(app).post('/api/auth/register').send(payload);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: payload.username, password: 'senhaerrada' });

    expect(res.status).toBe(401);
  });

  test('não deve autenticar usuário inexistente', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'naoexiste', password: 'qualquer123' });

    expect(res.status).toBe(401);
  });

  test('deve retornar dados do usuário autenticado em /me', async () => {
    const payload = randomUser();
    const registerRes = await request(app).post('/api/auth/register').send(payload);
    const { token } = registerRes.body;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe(payload.username);
  });

  test('deve rejeitar acesso a /me sem token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('deve rejeitar acesso a /me com token inválido', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token.invalido.aqui');

    expect(res.status).toBe(401);
  });
});
