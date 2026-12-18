// Modo demonstração: usado quando não há API (ex.: site publicado só com o front-end).
// Responde com uma cópia dos dados de exemplo (demo.json) e não salva nada.
import dados from './demo.json';
import { avaliarAssistente } from '../../backend/src/catalogo.js';

const AVISO = 'Modo demonstração: as alterações não são salvas.';

function listarChamados(q) {
  const tem = (campo, termo) => String(campo ?? '').toLowerCase().includes(termo.toLowerCase());
  const busca = (q.get('busca') || '').replace(/^#/, '');
  return dados['/chamados'].filter((c) => {
    const st = q.get('status');
    if (st === 'abertos' ? ['resolvido', 'fechado'].includes(c.status) : st && c.status !== st) return false;
    for (const k of ['setor', 'categoria', 'prioridade']) if (q.get(k) && c[k] !== q.get(k)) return false;
    const tec = q.get('tecnico');
    if (tec === 'nenhum' ? c.tecnico_id != null : tec && String(c.tecnico_id) !== tec) return false;
    if (q.get('nome') && !tem(c.nome_usuario, q.get('nome'))) return false;
    if (q.get('data_inicio') && c.criado_em.slice(0, 10) < q.get('data_inicio')) return false;
    if (q.get('data_fim') && c.criado_em.slice(0, 10) > q.get('data_fim')) return false;
    return !busca || tem(c.descricao, busca) || tem(c.nome_usuario, busca) || tem(c.patrimonio, busca)
      || String(c.id).padStart(3, '0').includes(busca);
  });
}

export function demo(caminho, { method = 'GET', body } = {}) {
  const [rota, query = ''] = caminho.split('?');
  if (method === 'GET') {
    if (rota === '/chamados') return listarChamados(new URLSearchParams(query));
    if (rota in dados) return structuredClone(dados[rota]);
    throw new Error('Não encontrado no modo demonstração.');
  }
  if (rota === '/auth/entrar') return { token: 'demo' };
  if (rota === '/chamados/assistente') return avaliarAssistente(body?.categoria, body?.respostas);
  if (rota.startsWith('/notificacoes')) return null;
  throw new Error(AVISO);
}
