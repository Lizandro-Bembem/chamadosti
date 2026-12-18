// Cria o banco (se não existir), as tabelas e os dados iniciais.
// Uso: npm run db:setup              -> estrutura + usuários e dados de demonstração
//      npm run db:setup -- --sem-demo -> estrutura + apenas o administrador
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { PRIORIDADES } from './catalogo.js';

const semDemo = process.argv.includes('--sem-demo');

async function criarBancoSeNecessario() {
  const url = new URL(config.databaseUrl);
  const nomeBanco = decodeURIComponent(url.pathname.slice(1));
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(nomeBanco)) throw new Error(`Nome de banco inválido: ${nomeBanco}`);

  url.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: url.toString() });
  await admin.connect();
  try {
    const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [nomeBanco]);
    if (!rowCount) {
      await admin.query(`CREATE DATABASE "${nomeBanco}" ENCODING 'UTF8' TEMPLATE template0`);
      console.log(`Banco "${nomeBanco}" criado.`);
    }
  } finally {
    await admin.end();
  }
}

const USUARIOS = [
  { nome: 'Administrador TI', email: 'admin@empresa.local', senha: 'admin123', perfil: 'admin', setor: 'TI', ramal: '2000' },
  { nome: 'Ana Souza', email: 'ana.ti@empresa.local', senha: '123456', perfil: 'tecnico', setor: 'TI', ramal: '2001' },
  { nome: 'Pedro Lima', email: 'pedro.ti@empresa.local', senha: '123456', perfil: 'tecnico', setor: 'TI', ramal: '2002' },
  { nome: 'João Silva', email: 'joao@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Financeiro', ramal: '2010' },
  { nome: 'Maria Santos', email: 'maria@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Compras', ramal: '2020' },
  { nome: 'Carlos Oliveira', email: 'carlos@empresa.local', senha: '123456', perfil: 'usuario', setor: 'RH', ramal: '2030' },
  { nome: 'Fernanda Costa', email: 'fernanda@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Comercial', ramal: '2040' },
  { nome: 'Rafael Mendes', email: 'rafael.ti@empresa.local', senha: '123456', perfil: 'tecnico', setor: 'TI', ramal: '2003' },
  { nome: 'Juliana Rocha', email: 'juliana@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Marketing', ramal: '2050' },
  { nome: 'Bruno Almeida', email: 'bruno@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Logística', ramal: '2060' },
  { nome: 'Patrícia Gomes', email: 'patricia@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Jurídico', ramal: '2070' },
  { nome: 'Lucas Ferreira', email: 'lucas@empresa.local', senha: '123456', perfil: 'usuario', setor: 'Diretoria', ramal: '2080' },
];

const EQUIPAMENTOS = [
  ['FIN-PC01', 'joao@empresa.local', 'Financeiro', '192.168.1.21', '3C:52:82:1A:4F:10', 'PAT-1001', 'Windows 11 Pro', 'Office 2021', 'Windows Defender'],
  ['COMP-PC01', 'maria@empresa.local', 'Compras', '192.168.1.35', '3C:52:82:1A:4F:22', 'PAT-1002', 'Windows 11 Pro', 'Microsoft 365', 'Windows Defender'],
  ['RH-PC01', 'carlos@empresa.local', 'RH', '192.168.1.48', '3C:52:82:1A:4F:31', 'PAT-1003', 'Windows 10 Pro', 'Office 2019', 'Kaspersky'],
  ['COM-NB01', 'fernanda@empresa.local', 'Comercial', '192.168.1.62', '3C:52:82:1A:4F:47', 'PAT-1004', 'Windows 11 Pro', 'Microsoft 365', 'Windows Defender'],
  ['FIN-PC02', null, 'Financeiro', '192.168.1.22', '3C:52:82:1A:4F:11', 'PAT-1005', 'Windows 10 Pro', 'Office 2019', 'Windows Defender'],
  ['MKT-PC01', 'juliana@empresa.local', 'Marketing', '192.168.1.71', '3C:52:82:1A:4F:58', 'PAT-1006', 'Windows 11 Pro', 'Microsoft 365', 'Windows Defender'],
  ['LOG-PC01', 'bruno@empresa.local', 'Logística', '192.168.1.84', '3C:52:82:1A:4F:63', 'PAT-1007', 'Windows 10 Pro', 'Office 2019', 'Kaspersky'],
  ['JUR-NB01', 'patricia@empresa.local', 'Jurídico', '192.168.1.92', '3C:52:82:1A:4F:75', 'PAT-1008', 'Windows 11 Pro', 'Microsoft 365', 'Windows Defender'],
  ['DIR-NB01', 'lucas@empresa.local', 'Diretoria', '192.168.1.10', '3C:52:82:1A:4F:80', 'PAT-1009', 'Windows 11 Pro', 'Microsoft 365', 'Windows Defender'],
  ['LOG-PC02', null, 'Logística', '192.168.1.85', '3C:52:82:1A:4F:64', 'PAT-1010', 'Windows 10 Pro', 'Office 2016', 'Windows Defender'],
  ['RH-PC02', null, 'RH', '192.168.1.49', '3C:52:82:1A:4F:32', 'PAT-1011', 'Windows 11 Pro', 'Office 2021', 'Kaspersky'],
];

const BASE_CONHECIMENTO = [
  ['impressora', 'Impressora não imprime', ['Verificar cabo', 'Reiniciar spool', 'Testar impressão']],
  ['internet', 'Estação sem internet', ['Verificar cabo', 'Testar ping', 'Reiniciar adaptador', 'Verificar DHCP']],
  ['email', 'E-mail não funciona', ['Outlook offline', 'Caixa cheia', 'Senha expirada', 'Servidor']],
  ['computador_nao_liga', 'Computador não liga', ['Verificar cabo de energia e tomada', 'Testar estabilizador', 'Verificar luz da fonte', 'Testar com outra fonte']],
  ['computador_lento', 'Computador lento', ['Verificar uso de CPU e memória', 'Verificar espaço em disco', 'Executar verificação do antivírus', 'Verificar atualizações pendentes']],
  ['senha', 'Redefinição de senha', ['Confirmar identidade do usuário', 'Desbloquear conta no AD', 'Gerar senha temporária', 'Exigir troca no próximo login']],
  ['sistema', 'Sistema indisponível', ['Verificar se o serviço está no ar', 'Testar acesso de outra estação', 'Verificar logs do servidor', 'Acionar fornecedor se necessário']],
  ['acesso_pasta', 'Acesso a pasta de rede', ['Confirmar aprovação do gestor', 'Verificar grupo do usuário no AD', 'Ajustar permissões da pasta', 'Remapear unidade de rede']],
  ['telefonia', 'Ramal sem funcionar', ['Verificar cabo e energia do aparelho', 'Conferir registro do ramal no PABX', 'Testar ligação interna e externa', 'Trocar o aparelho se necessário']],
  ['cameras', 'Câmera sem imagem', ['Verificar energia (PoE) e cabo', 'Testar ping no IP da câmera', 'Reiniciar a câmera', 'Conferir gravação no DVR/NVR']],
  ['permissoes', 'Instalação de programa', ['Confirmar aprovação do gestor', 'Verificar licença do programa', 'Instalar com conta administrativa', 'Registrar no inventário']],
];

// [email solicitante, categoria, prioridade, descrição, status, técnico, minutos atrás, minutos até resolver]
const CHAMADOS_DEMO = [
  ['joao@empresa.local', 'impressora', 'media', 'A impressora do financeiro não imprime nada, os documentos ficam parados na fila.', 'aberto', null, 40, null, 'PAT-1001'],
  ['maria@empresa.local', 'internet', 'alta', 'Estou sem internet desde que cheguei. O cabo está conectado.', 'aberto', null, 25, null, 'PAT-1002'],
  ['carlos@empresa.local', 'email', 'media', 'O Outlook não envia e-mails, ficam na caixa de saída.', 'aberto', null, 10, null, 'PAT-1003'],
  ['fernanda@empresa.local', 'computador_lento', 'baixa', 'O notebook está muito lento para abrir o sistema de vendas.', 'em_atendimento', 'ana.ti@empresa.local', 180, null, 'PAT-1004'],
  ['joao@empresa.local', 'sistema', 'alta', 'O sistema financeiro mostra erro de conexão ao gerar boletos.', 'aguardando_fornecedor', 'pedro.ti@empresa.local', 300, null, null],
  ['maria@empresa.local', 'senha', 'media', 'Preciso redefinir a senha do sistema de compras.', 'aguardando_usuario', 'ana.ti@empresa.local', 150, null, null],
  ['carlos@empresa.local', 'acesso_pasta', 'baixa', 'Preciso de acesso à pasta \\\\servidor\\RH\\Folha.', 'em_atendimento', 'pedro.ti@empresa.local', 90, null, null],
  ['fernanda@empresa.local', 'telefonia', 'media', 'Meu ramal não recebe ligações externas.', 'resolvido', 'ana.ti@empresa.local', 60 * 26, 95, null],
  ['joao@empresa.local', 'impressora', 'media', 'Impressora com papel atolado.', 'fechado', 'pedro.ti@empresa.local', 60 * 50, 40, 'PAT-1001'],
  ['maria@empresa.local', 'internet', 'critica', 'Setor de compras inteiro sem internet.', 'fechado', 'ana.ti@empresa.local', 60 * 72, 25, null],
  ['carlos@empresa.local', 'email', 'media', 'Caixa de correio cheia, não recebo e-mails.', 'fechado', 'ana.ti@empresa.local', 60 * 96, 120, 'PAT-1003'],
  ['fernanda@empresa.local', 'cameras', 'alta', 'Câmera da recepção sem imagem.', 'fechado', 'pedro.ti@empresa.local', 60 * 120, 150, null],
  ['joao@empresa.local', 'computador_nao_liga', 'alta', 'O computador não liga, nenhuma luz acende.', 'fechado', 'pedro.ti@empresa.local', 60 * 150, 180, 'PAT-1005'],
  ['maria@empresa.local', 'permissoes', 'baixa', 'Instalar o leitor de PDF no meu computador.', 'fechado', 'ana.ti@empresa.local', 60 * 170, 300, 'PAT-1002'],
  ['carlos@empresa.local', 'senha', 'media', 'Conta do Windows bloqueada.', 'fechado', 'ana.ti@empresa.local', 60 * 200, 15, null],
  ['fernanda@empresa.local', 'outros', 'baixa', 'Solicito um mouse novo, o atual está falhando.', 'fechado', 'pedro.ti@empresa.local', 60 * 240, 600, null],
  ['joao@empresa.local', 'email', 'media', 'Outlook pedindo senha toda hora.', 'fechado', 'pedro.ti@empresa.local', 60 * 300, 35, 'PAT-1001'],
  ['carlos@empresa.local', 'impressora', 'media', 'Impressora do RH imprimindo manchado.', 'fechado', 'ana.ti@empresa.local', 60 * 330, 520, null],
  ['juliana@empresa.local', 'permissoes', 'media', 'Preciso do Photoshop instalado para as artes da campanha.', 'aberto', null, 15, null, 'PAT-1006'],
  ['bruno@empresa.local', 'impressora', 'critica', 'Impressora de etiquetas parada, expedição travada.', 'em_atendimento', 'rafael.ti@empresa.local', 35, null, 'PAT-1007'],
  ['patricia@empresa.local', 'acesso_pasta', 'media', 'Sem acesso à pasta de contratos depois da troca de computador.', 'aberto', null, 55, null, 'PAT-1008'],
  ['lucas@empresa.local', 'email', 'alta', 'Não consigo acessar o e-mail no celular.', 'em_atendimento', 'ana.ti@empresa.local', 70, null, null],
  ['juliana@empresa.local', 'internet', 'media', 'Wi-Fi da sala de reunião caindo toda hora.', 'aguardando_fornecedor', 'rafael.ti@empresa.local', 60 * 6, null, null],
  ['bruno@empresa.local', 'computador_lento', 'media', 'Computador da logística travando ao emitir notas.', 'aguardando_usuario', 'pedro.ti@empresa.local', 60 * 4, null, 'PAT-1007'],
  ['patricia@empresa.local', 'telefonia', 'baixa', 'Headset do ramal com chiado.', 'resolvido', 'rafael.ti@empresa.local', 60 * 8, 60, null],
  ['lucas@empresa.local', 'sistema', 'critica', 'ERP fora do ar para toda a diretoria.', 'fechado', 'pedro.ti@empresa.local', 60 * 30, 20, null],
  ['juliana@empresa.local', 'senha', 'media', 'Senha do e-mail expirou.', 'fechado', 'rafael.ti@empresa.local', 60 * 45, 10, null],
  ['bruno@empresa.local', 'cameras', 'alta', 'Câmeras do estoque sem gravar desde ontem.', 'fechado', 'rafael.ti@empresa.local', 60 * 80, 200, null],
  ['patricia@empresa.local', 'computador_nao_liga', 'alta', 'Notebook não liga após queda de energia.', 'fechado', 'ana.ti@empresa.local', 60 * 110, 240, 'PAT-1008'],
  ['lucas@empresa.local', 'outros', 'baixa', 'Solicito um segundo monitor.', 'fechado', 'rafael.ti@empresa.local', 60 * 140, 900, 'PAT-1009'],
  ['juliana@empresa.local', 'impressora', 'baixa', 'Impressora colorida com cor desbotada.', 'fechado', 'pedro.ti@empresa.local', 60 * 190, 400, null],
  ['bruno@empresa.local', 'internet', 'alta', 'Coletores de dados sem conexão no galpão.', 'fechado', 'pedro.ti@empresa.local', 60 * 220, 75, 'PAT-1010'],
  ['carlos@empresa.local', 'sistema', 'media', 'Sistema de ponto não abre.', 'fechado', 'rafael.ti@empresa.local', 60 * 260, 50, 'PAT-1011'],
  ['fernanda@empresa.local', 'email', 'baixa', 'Assinatura de e-mail desconfigurada.', 'fechado', 'ana.ti@empresa.local', 60 * 290, 30, 'PAT-1004'],
];

async function popular(db) {
  const { rows } = await db.query('SELECT count(*)::int AS total FROM usuarios');
  if (rows[0].total > 0) {
    console.log('O banco já possui usuários: dados iniciais não foram inseridos novamente.');
    return;
  }

  const ids = {};
  for (const u of semDemo ? USUARIOS.slice(0, 1) : USUARIOS) {
    const r = await db.query(
      `INSERT INTO usuarios (nome, email, senha_hash, perfil, setor, ramal)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [u.nome, u.email, await bcrypt.hash(u.senha, 10), u.perfil, u.setor, u.ramal],
    );
    ids[u.email] = { id: r.rows[0].id, ...u };
  }

  for (const [categoria, titulo, passos] of BASE_CONHECIMENTO) {
    await db.query('INSERT INTO base_conhecimento (categoria, titulo, passos) VALUES ($1, $2, $3)',
      [categoria, titulo, JSON.stringify(passos)]);
  }

  if (semDemo) return;

  const equipamentoPorPatrimonio = {};
  for (const [nome, email, setor, ip, mac, patrimonio, windows, office, antivirus] of EQUIPAMENTOS) {
    const r = await db.query(
      `INSERT INTO equipamentos (nome_computador, usuario_id, setor, ip, mac, patrimonio, windows, office, antivirus)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [nome, email ? ids[email].id : null, setor, ip, mac, patrimonio, windows, office, antivirus],
    );
    equipamentoPorPatrimonio[patrimonio] = r.rows[0].id;
  }

  const sla = Object.fromEntries(PRIORIDADES.map((p) => [p.id, p.slaMinutos]));
  for (const [email, categoria, prioridade, descricao, status, tecnicoEmail, atras, resolucao, patrimonio] of CHAMADOS_DEMO) {
    const sol = ids[email];
    const tec = tecnicoEmail ? ids[tecnicoEmail] : null;
    const finalizado = status === 'resolvido' || status === 'fechado';
    const { rows: [c] } = await db.query(
      `INSERT INTO chamados (solicitante_id, nome_usuario, setor, ramal, patrimonio, equipamento_id, categoria,
                             prioridade, descricao, status, tecnico_id, criado_em, atualizado_em, sla_limite,
                             sla_alertado, atendimento_inicio, resolvido_em, fechado_em)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::text, $11,
               now() - make_interval(mins => $12),
               now() - make_interval(mins => $12) + make_interval(mins => COALESCE($14, 2)),
               now() - make_interval(mins => $12) + make_interval(mins => $13),
               $15,
               CASE WHEN $11::int IS NULL THEN NULL ELSE now() - make_interval(mins => $12) + interval '2 minutes' END,
               CASE WHEN $14::int IS NULL THEN NULL ELSE now() - make_interval(mins => $12) + make_interval(mins => $14) END,
               CASE WHEN $10::text = 'fechado' THEN now() - make_interval(mins => $12) + make_interval(mins => $14 + 1) END)
       RETURNING id, criado_em`,
      [sol.id, sol.nome, sol.setor, sol.ramal, patrimonio, equipamentoPorPatrimonio[patrimonio] ?? null,
        categoria, prioridade, descricao, status, tec?.id ?? null, atras, sla[prioridade],
        finalizado ? resolucao : null, finalizado],
    );

    const evento = (minutos, usuarioId, texto, tipo = 'evento') => db.query(
      `INSERT INTO historico (chamado_id, usuario_id, tipo, descricao, criado_em)
       VALUES ($1, $2, $3, $4, $5::timestamptz + make_interval(mins => $6))`,
      [c.id, usuarioId, tipo, texto, c.criado_em, minutos],
    );
    await evento(0, sol.id, 'Chamado aberto');
    if (tec) {
      await evento(2, tec.id, `Técnico ${tec.nome} assumiu`);
      await evento(2, tec.id, 'Status alterado: Aberto → Em atendimento');
      if (status === 'aguardando_usuario') {
        await evento(10, tec.id, 'Pode confirmar qual sistema e se aparece alguma mensagem de erro?', 'comentario');
        await evento(10, tec.id, 'Status alterado: Em atendimento → Aguardando usuário');
      }
      if (status === 'aguardando_fornecedor') {
        await evento(30, tec.id, 'Erro no servidor do fornecedor. Chamado aberto junto ao suporte do sistema.', 'comentario');
        await evento(30, tec.id, 'Status alterado: Em atendimento → Aguardando fornecedor');
      }
    }
    if (finalizado) {
      await evento(resolucao, tec.id, 'Problema resolvido', 'comentario');
      await evento(resolucao, tec.id, 'Status alterado: Em atendimento → Resolvido');
      if (status === 'fechado') {
        await evento(resolucao + 1, sol.id, 'Solução confirmada pelo usuário. Chamado encerrado');
      }
    }
  }
}

async function preparar({ apagar = false } = {}) {
  const db = new pg.Client({ connectionString: config.databaseUrl, options: `-c timezone=${config.timezone}` });
  await db.connect();
  try {
    await db.query(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
    await db.query('BEGIN');
    if (apagar) {
      await db.query('TRUNCATE notificacoes, historico, chamados, equipamentos, base_conhecimento, usuarios RESTART IDENTITY CASCADE');
    }
    await popular(db);
    await db.query('COMMIT');
  } catch (erro) {
    await db.query('ROLLBACK').catch(() => {});
    throw erro;
  } finally {
    await db.end();
  }
}

/** Apaga tudo e recria os dados de demonstração (usado pelo reset diário). */
export const resetarBanco = () => preparar({ apagar: true });

// Só executa a configuração quando rodado direto (npm run db:setup), não quando importado pela API.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  criarBancoSeNecessario()
    .then(() => preparar())
    .then(() => console.log('Pronto! Rode npm run dev e clique em Entrar.'))
    .catch((erro) => {
      console.error('Falha ao preparar o banco:', erro.message);
      process.exit(1);
    });
}
