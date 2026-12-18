import { Router } from 'express';
import { query } from '../db.js';
import { HttpError, autenticar, gerarToken } from '../auth.js';

export const authRouter = Router();

// Sistema sem login: o botão "Entrar" abre direto com o primeiro administrador ativo.
authRouter.post('/entrar', async (req, res) => {
  const { rows } = await query(
    "SELECT id, nome, email, perfil, setor, ramal, ativo FROM usuarios WHERE perfil = 'admin' AND ativo ORDER BY id LIMIT 1",
  );
  if (!rows[0]) throw new HttpError(503, 'Nenhum administrador ativo. Rode npm run db:setup.');
  res.json({ token: gerarToken(rows[0]), usuario: rows[0] });
});

authRouter.get('/me', autenticar, (req, res) => res.json(req.usuario));
