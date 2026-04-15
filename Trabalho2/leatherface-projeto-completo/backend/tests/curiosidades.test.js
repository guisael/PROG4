const request = require('supertest');
const app = require('../src/app');

async function getToken() {
  const suffix = Math.random().toString(36).slice(2, 10);
  const payload = { username: `admin_${suffix}`, password: 'senha123' };
  const res = await request(app).post('/api/auth/register').send(payload);
  return res.body.token;
}

describe('CRUD de Curiosidades', () => {
  test('GET /api/curiosidades deve funcionar sem autenticação e retornar array', async () => {
    const res = await request(app).get('/api/curiosidades');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('POST /api/curiosidades deve rejeitar requisição sem token', async () => {
    const res = await request(app).post('/api/curiosidades').send({
      titulo: 'Teste',
      conteudo: 'Conteúdo de teste',
      ordem: 0,
    });
    expect(res.status).toBe(401);
  });

  test('POST /api/curiosidades deve criar uma curiosidade com token válido', async () => {
    const token = await getToken();
    const res = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Curiosidade de Teste',
        conteudo: 'O set era muito quente.',
        imagem: 'https://example.com/imagem.jpg',
        ordem: 5,
      });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.titulo).toBe('Curiosidade de Teste');
    expect(res.body.ordem).toBe(5);
  });

  test('POST /api/curiosidades deve validar campos obrigatórios', async () => {
    const token = await getToken();
    const res = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: '' });

    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('GET /api/curiosidades/:id deve retornar item específico', async () => {
    const token = await getToken();
    const criado = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Item Único', conteudo: 'Conteúdo único', ordem: 1 });

    const res = await request(app).get(`/api/curiosidades/${criado.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.titulo).toBe('Item Único');
  });

  test('GET /api/curiosidades/:id deve retornar 404 para item inexistente', async () => {
    const res = await request(app).get('/api/curiosidades/999999');
    expect(res.status).toBe(404);
  });

  test('PUT /api/curiosidades/:id deve rejeitar sem token', async () => {
    const token = await getToken();
    const criado = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Original', conteudo: 'Texto original', ordem: 2 });

    const res = await request(app)
      .put(`/api/curiosidades/${criado.body.id}`)
      .send({ titulo: 'Alterado sem permissão' });

    expect(res.status).toBe(401);
  });

  test('PUT /api/curiosidades/:id deve atualizar com token válido', async () => {
    const token = await getToken();
    const criado = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Original', conteudo: 'Texto original', ordem: 2 });

    const res = await request(app)
      .put(`/api/curiosidades/${criado.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Atualizado', ordem: 9 });

    expect(res.status).toBe(200);
    expect(res.body.titulo).toBe('Atualizado');
    expect(res.body.ordem).toBe(9);
    expect(res.body.conteudo).toBe('Texto original'); // manteve o que não foi alterado
  });

  test('PUT /api/curiosidades/:id deve retornar 404 para item inexistente', async () => {
    const token = await getToken();
    const res = await request(app)
      .put('/api/curiosidades/999999')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Não importa' });

    expect(res.status).toBe(404);
  });

  test('DELETE /api/curiosidades/:id deve rejeitar sem token', async () => {
    const token = await getToken();
    const criado = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Para deletar', conteudo: 'Texto', ordem: 3 });

    const res = await request(app).delete(`/api/curiosidades/${criado.body.id}`);
    expect(res.status).toBe(401);
  });

  test('DELETE /api/curiosidades/:id deve remover com token válido', async () => {
    const token = await getToken();
    const criado = await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Para deletar', conteudo: 'Texto', ordem: 3 });

    const res = await request(app)
      .delete(`/api/curiosidades/${criado.body.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);

    const buscaRes = await request(app).get(`/api/curiosidades/${criado.body.id}`);
    expect(buscaRes.status).toBe(404);
  });

  test('GET /api/curiosidades deve retornar itens ordenados pelo campo ordem', async () => {
    const token = await getToken();
    await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'C', conteudo: 'Texto C', ordem: 30 });
    await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'A', conteudo: 'Texto A', ordem: 10 });
    await request(app)
      .post('/api/curiosidades')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'B', conteudo: 'Texto B', ordem: 20 });

    const res = await request(app).get('/api/curiosidades');
    const ordens = res.body.map((c) => c.ordem);
    const ordensOrdenadas = [...ordens].sort((a, b) => a - b);
    expect(ordens).toEqual(ordensOrdenadas);
  });
});
