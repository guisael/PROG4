require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const db = require('./config/db');
const UserModel = require('./models/userModel');
const CuriosidadeModel = require('./models/curiosidadeModel');

const curiosidadesIniciais = [
  '🎬 O filme original foi rodado em apenas 4 semanas, com atores exaustos pelo calor do Texas.',
  '🌡️ As temperaturas no set chegavam a 43°C. A cena final da perseguição levou uma semana inteira para ser filmada.',
  '🪚 Gunnar Hansen (Leatherface original) nunca havia visto um filme de terror antes de aceitar o papel.',
  '💀 O crânio e os ossos usados no filme eram reais, vindos de uma universidade médica indiana.',
  '🎭 Leatherface usa 3 máscaras diferentes no original, cada uma representando uma emoção diferente.',
  '📽️ O filme foi banido na Austrália, Reino Unido e vários outros países por anos após o lançamento.',
  '💰 Apesar do orçamento de $140.000, o filme arrecadou mais de $30 milhões globalmente.',
  '🧠 Tobe Hooper se inspirou em Ed Gein, serial killer que de fato fazia objetos com partes humanas.',
  '🎥 A estética documental foi proposital — Hooper queria que parecesse filmagem real encontrada.',
  '⚙️ A serra elétrica no filme era real e funcionava. Vários acidentes menores ocorreram durante as filmagens.',
];

function seed() {
  // Usuário administrador padrão (troque a senha em produção!)
  const adminUsername = 'admin';
  const adminPassword = 'admin123';

  if (!UserModel.findByUsername(adminUsername)) {
    const passwordHash = bcrypt.hashSync(adminPassword, 10);
    UserModel.create({ username: adminUsername, passwordHash });
    console.log(`✅ Usuário admin criado (usuário: ${adminUsername} / senha: ${adminPassword})`);
  } else {
    console.log('ℹ️  Usuário admin já existe, pulando criação.');
  }

  const existentes = CuriosidadeModel.findAll();
  if (existentes.length === 0) {
    curiosidadesIniciais.forEach((texto, index) => {
      CuriosidadeModel.create({
        titulo: `Curiosidade #${index + 1}`,
        conteudo: texto,
        imagem: null,
        ordem: index,
      });
    });
    console.log(`✅ ${curiosidadesIniciais.length} curiosidades iniciais inseridas.`);
  } else {
    console.log('ℹ️  Já existem curiosidades cadastradas, pulando seed.');
  }
}

seed();
db.close();
