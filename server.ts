import express, { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { dbStore, hashPassword } from './server/store.ts';
import {
  AvatarId,
  ChildProfile,
  DayOfWeek,
  FamilySnapshot,
  Mission,
  MISSION_CATEGORIES,
  MissionCategory,
  MissionCompletion,
  MissionFrequency,
  PLAN_CONFIGS,
  RedemptionStatus,
  Reward,
  RewardRedemption,
  StarTransaction,
  ThemeColor
} from './src/domain/types.ts';
import {
  calculateChildStarBalance,
  canActivateChildProfile,
  canActivateMission,
  evaluateRedemptionTransition,
  hasDuplicateCompletionForDate,
  hasStarRewardForCompletion,
  validateRewardRedemptionRequest
} from './src/domain/rules.ts';

const app = express();
app.use(express.json({ limit: '1mb' }));

interface AuthenticatedRequest extends Request {
  familyId?: string;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isStripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY;
  return Boolean(key && key.startsWith('sk_') && !key.includes('ficticia'));
}

function buildFamilySnapshot(familyId: string): FamilySnapshot | null {
  return dbStore.read((db) => {
    const family = db.families.find((f) => f.id === familyId);
    if (!family) return null;

    const { passwordHash: _omitted, ...safeFamily } = family;
    const planConfig = PLAN_CONFIGS[family.planTier];

    return {
      family: safeFamily,
      planConfig,
      stripeConfigured: isStripeConfigured(),
      children: db.children.filter((c) => c.familyId === familyId),
      missions: db.missions.filter((m) => m.familyId === familyId),
      completions: db.completions.filter((c) => c.familyId === familyId),
      transactions: db.transactions
        .filter((t) => t.familyId === familyId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      rewards: db.rewards.filter((r) => r.familyId === familyId),
      redemptions: db.redemptions
        .filter((r) => r.familyId === familyId)
        .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    };
  });
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sessão expirada ou não autenticada. Faça login novamente.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const session = dbStore.read((db) =>
    db.sessions.find((s) => s.token === token && new Date(s.expiresAt) > new Date())
  );

  if (!session) {
    res.status(401).json({ error: 'Sessão inválida ou expirada. Faça login novamente.' });
    return;
  }

  req.familyId = session.familyId;
  next();
}

// ============================================================================
// 4.1. AUTENTICAÇÃO, SESSÃO E RECUPERAÇÃO DE SENHA
// ============================================================================

app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { familyName, guardianName, email, password, parentPin } = req.body as Record<string, string>;

    if (!familyName || familyName.trim().length < 2) {
      res.status(400).json({ error: 'Informe o nome da família (mínimo de 2 caracteres).' });
      return;
    }
    if (!guardianName || guardianName.trim().length < 2) {
      res.status(400).json({ error: 'Informe o nome do responsável.' });
      return;
    }
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      res.status(400).json({ error: 'Informe um endereço de e-mail válido.' });
      return;
    }
    if (!password || password.length < 6) {
      res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
      return;
    }
    const pin = (parentPin || '1234').trim();
    if (!/^\d{4}$/.test(pin)) {
      res.status(400).json({ error: 'O PIN dos responsáveis deve conter exatamente 4 dígitos numéricos.' });
      return;
    }

    const result = await dbStore.transact((db) => {
      if (db.families.some((f) => f.email.toLowerCase() === cleanEmail)) {
        throw new Error('Já existe uma conta cadastrada com este e-mail.');
      }

      const familyId = `fam-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();

      db.families.push({
        id: familyId,
        familyName: familyName.trim(),
        guardianName: guardianName.trim(),
        email: cleanEmail,
        passwordHash: hashPassword(password),
        parentPin: pin,
        planTier: 'free',
        stripeSubscriptionStatus: 'inactive',
        createdAt: now
      });

      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
      db.sessions.push({ token, familyId, expiresAt });

      return { token, familyId };
    });

    const snapshot = buildFamilySnapshot(result.familyId);
    res.status(201).json({ token: result.token, snapshot });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao criar conta familiar.';
    res.status(400).json({ error: message });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as Record<string, string>;
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail || !password) {
      res.status(400).json({ error: 'Preencha seu e-mail e senha para entrar.' });
      return;
    }

    const result = await dbStore.transact((db) => {
      const family = db.families.find((f) => f.email.toLowerCase() === cleanEmail);
      if (!family || family.passwordHash !== hashPassword(password)) {
        throw new Error('E-mail ou senha incorretos.');
      }

      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
      db.sessions.push({ token, familyId: family.id, expiresAt });

      return { token, familyId: family.id };
    });

    const snapshot = buildFamilySnapshot(result.familyId);
    res.json({ token: result.token, snapshot });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha na autenticação.';
    res.status(401).json({ error: message });
  }
});

app.post('/api/auth/demo-session', async (_req: Request, res: Response) => {
  try {
    const result = await dbStore.transact((db) => {
      const demoFamily = db.families.find((f) => f.id === 'fam-oliveira-01') || db.families[0];
      if (!demoFamily) {
        throw new Error('Família de demonstração não encontrada.');
      }
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
      db.sessions.push({ token, familyId: demoFamily.id, expiresAt });
      return { token, familyId: demoFamily.id };
    });

    const snapshot = buildFamilySnapshot(result.familyId);
    res.json({ token: result.token, snapshot });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao iniciar sessão.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/auth/logout', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.slice('Bearer '.length).trim();
  await dbStore.transact((db) => {
    db.sessions = db.sessions.filter((s) => s.token !== token);
  });
  res.json({ ok: true });
});

app.post('/api/auth/recover-password', async (req: Request, res: Response) => {
  try {
    const { email, newPassword } = req.body as Record<string, string>;
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      res.status(400).json({ error: 'Informe um e-mail válido para redefinir a senha.' });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'A nova senha deve possuir no mínimo 6 caracteres.' });
      return;
    }

    await dbStore.transact((db) => {
      const family = db.families.find((f) => f.email.toLowerCase() === cleanEmail);
      if (!family) {
        throw new Error('Nenhuma conta familiar encontrada para o e-mail informado.');
      }
      family.passwordHash = hashPassword(newPassword);
    });

    res.json({
      ok: true,
      message: 'Senha atualizada com sucesso. Você já pode entrar com a nova senha.'
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao recuperar senha.';
    res.status(400).json({ error: message });
  }
});

app.post('/api/auth/verify-pin', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { pin } = req.body as { pin?: string };
  const familyId = req.familyId!;

  const isValid = dbStore.read((db) => {
    const fam = db.families.find((f) => f.id === familyId);
    return Boolean(fam && fam.parentPin === (pin || '').trim());
  });

  if (!isValid) {
    res.status(403).json({ error: 'PIN dos responsáveis incorreto. Tente novamente (Padrão: 1234).' });
    return;
  }

  res.json({ ok: true });
});

// ============================================================================
// SNAPSHOT DA FAMÍLIA (ISOLAMENTO MULTI-TENANT ESTRITO)
// ============================================================================

app.get('/api/family/snapshot', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const snapshot = buildFamilySnapshot(req.familyId!);
  if (!snapshot) {
    res.status(404).json({ error: 'Família não encontrada.' });
    return;
  }
  res.json({ snapshot });
});

app.patch('/api/family/settings', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { familyName, guardianName, parentPin } = req.body as Record<string, string>;

    await dbStore.transact((db) => {
      const fam = db.families.find((f) => f.id === familyId);
      if (!fam) throw new Error('Família não encontrada.');

      if (typeof familyName === 'string' && familyName.trim().length >= 2) {
        fam.familyName = familyName.trim();
      }
      if (typeof guardianName === 'string' && guardianName.trim().length >= 2) {
        fam.guardianName = guardianName.trim();
      }
      if (typeof parentPin === 'string') {
        if (!/^\d{4}$/.test(parentPin.trim())) {
          throw new Error('O PIN dos responsáveis deve ter 4 dígitos numéricos.');
        }
        fam.parentPin = parentPin.trim();
      }
    });

    res.json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao atualizar configurações.' });
  }
});

// Exclusão completa de conta e dados (Privacidade Infantil e LGPD)
app.delete('/api/family/account', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const familyId = req.familyId!;
  await dbStore.transact((db) => {
    db.families = db.families.filter((f) => f.id !== familyId);
    db.children = db.children.filter((c) => c.familyId !== familyId);
    db.missions = db.missions.filter((m) => m.familyId !== familyId);
    db.completions = db.completions.filter((c) => c.familyId !== familyId);
    db.transactions = db.transactions.filter((t) => t.familyId !== familyId);
    db.rewards = db.rewards.filter((r) => r.familyId !== familyId);
    db.redemptions = db.redemptions.filter((r) => r.familyId !== familyId);
    db.sessions = db.sessions.filter((s) => s.familyId !== familyId);
  });
  res.json({ ok: true });
});

// ============================================================================
// 4.2. PERFIS INFANTIS (COM VALIDAÇÃO DE LIMITES DO PLANO NO SERVIDOR)
// ============================================================================

app.post('/api/children', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { name, birthDate, avatarId, themeColor } = req.body as {
      name?: string;
      birthDate?: string;
      avatarId?: AvatarId;
      themeColor?: ThemeColor;
    };

    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: 'Informe o nome ou apelido da criança (mínimo de 2 letras).' });
      return;
    }

    await dbStore.transact((db) => {
      const fam = db.families.find((f) => f.id === familyId);
      if (!fam) throw new Error('Família não encontrada.');

      const limitCheck = canActivateChildProfile(db.children, familyId, fam.planTier);
      if (!limitCheck.allowed) {
        throw new Error(limitCheck.reason);
      }

      const newChild: ChildProfile = {
        id: `child-${crypto.randomUUID().slice(0, 8)}`,
        familyId,
        name: name.trim(),
        birthDate: birthDate ? birthDate.trim() : undefined,
        avatarId: avatarId || 'fox',
        themeColor: themeColor || 'amber',
        status: 'active',
        createdAt: new Date().toISOString()
      };

      db.children.push(newChild);
    });

    res.status(201).json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao cadastrar perfil infantil.' });
  }
});

app.patch('/api/children/:childId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { childId } = req.params;
    const { name, birthDate, avatarId, themeColor, status } = req.body as Partial<ChildProfile>;

    await dbStore.transact((db) => {
      const fam = db.families.find((f) => f.id === familyId);
      if (!fam) throw new Error('Família não encontrada.');

      const child = db.children.find((c) => c.id === childId && c.familyId === familyId);
      if (!child) {
        throw new Error('Perfil infantil não encontrado ou pertence a outra família.');
      }

      if (status === 'active' && child.status !== 'active') {
        const limitCheck = canActivateChildProfile(db.children, familyId, fam.planTier, child.id);
        if (!limitCheck.allowed) {
          throw new Error(limitCheck.reason);
        }
      }

      if (typeof name === 'string') {
        if (name.trim().length < 2) {
          throw new Error('O nome ou apelido deve ter pelo menos 2 caracteres.');
        }
        child.name = name.trim();
      }
      if (birthDate !== undefined) {
        child.birthDate = birthDate ? birthDate.trim() : undefined;
      }
      if (avatarId) child.avatarId = avatarId;
      if (themeColor) child.themeColor = themeColor;
      if (status === 'active' || status === 'archived') {
        child.status = status;
      }
    });

    res.json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao atualizar perfil infantil.' });
  }
});

// ============================================================================
// 4.3. ROTINAS E MISSÕES (COM VALIDAÇÃO DE PLANO E ISOLAMENTO)
// ============================================================================

app.post('/api/missions', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const {
      childId,
      title,
      description,
      category,
      icon,
      starsReward,
      daysOfWeek,
      scheduledTime,
      frequency,
      requiresApproval
    } = req.body as {
      childId?: string;
      title?: string;
      description?: string;
      category?: MissionCategory;
      icon?: string;
      starsReward?: number;
      daysOfWeek?: DayOfWeek[];
      scheduledTime?: string;
      frequency?: MissionFrequency;
      requiresApproval?: boolean;
    };

    if (!title || title.trim().length < 3) {
      res.status(400).json({ error: 'Informe um título claro para a missão (mínimo de 3 caracteres).' });
      return;
    }

    const stars = Number(starsReward);
    if (!Number.isFinite(stars) || stars < 1 || stars > 100) {
      res.status(400).json({ error: 'A quantidade de estrelas deve ser entre 1 e 100.' });
      return;
    }

    if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0) {
      res.status(400).json({ error: 'Selecione pelo menos um dia da semana para a missão.' });
      return;
    }

    const validCategory: MissionCategory =
      category && MISSION_CATEGORIES.includes(category) ? category : 'Personalizadas';

    await dbStore.transact((db) => {
      const fam = db.families.find((f) => f.id === familyId);
      if (!fam) throw new Error('Família não encontrada.');

      const limitCheck = canActivateMission(db.missions, familyId, fam.planTier);
      if (!limitCheck.allowed) {
        throw new Error(limitCheck.reason);
      }

      if (childId && childId !== 'all') {
        const ownsChild = db.children.some((c) => c.id === childId && c.familyId === familyId);
        if (!ownsChild) {
          throw new Error('Perfil infantil inválido para esta família.');
        }
      }

      const newMission: Mission = {
        id: `mis-${crypto.randomUUID().slice(0, 8)}`,
        familyId,
        childId: childId || 'all',
        title: title.trim(),
        description: (description || '').trim(),
        category: validCategory,
        icon: icon || 'sparkles',
        starsReward: Math.round(stars),
        daysOfWeek,
        scheduledTime: scheduledTime ? scheduledTime.trim() : undefined,
        frequency: frequency || 'daily',
        requiresApproval: Boolean(requiresApproval),
        status: 'active',
        createdAt: new Date().toISOString()
      };

      db.missions.push(newMission);
    });

    res.status(201).json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao criar missão.' });
  }
});

app.patch('/api/missions/:missionId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { missionId } = req.params;
    const updates = req.body as Partial<Mission>;

    await dbStore.transact((db) => {
      const fam = db.families.find((f) => f.id === familyId);
      if (!fam) throw new Error('Família não encontrada.');

      const mission = db.missions.find((m) => m.id === missionId && m.familyId === familyId);
      if (!mission) {
        throw new Error('Missão não encontrada ou pertence a outra família.');
      }

      if (updates.status === 'active' && mission.status !== 'active') {
        const limitCheck = canActivateMission(db.missions, familyId, fam.planTier, mission.id);
        if (!limitCheck.allowed) {
          throw new Error(limitCheck.reason);
        }
      }

      if (typeof updates.title === 'string') {
        if (updates.title.trim().length < 3) {
          throw new Error('O título da missão deve ter pelo menos 3 caracteres.');
        }
        mission.title = updates.title.trim();
      }
      if (typeof updates.description === 'string') {
        mission.description = updates.description.trim();
      }
      if (updates.category && MISSION_CATEGORIES.includes(updates.category)) {
        mission.category = updates.category;
      }
      if (typeof updates.icon === 'string') {
        mission.icon = updates.icon;
      }
      if (updates.starsReward !== undefined) {
        const stars = Number(updates.starsReward);
        if (!Number.isFinite(stars) || stars < 1 || stars > 100) {
          throw new Error('A recompensa deve estar entre 1 e 100 estrelas.');
        }
        mission.starsReward = Math.round(stars);
      }
      if (Array.isArray(updates.daysOfWeek) && updates.daysOfWeek.length > 0) {
        mission.daysOfWeek = updates.daysOfWeek;
      }
      if (updates.scheduledTime !== undefined) {
        mission.scheduledTime = updates.scheduledTime ? updates.scheduledTime.trim() : undefined;
      }
      if (updates.frequency) {
        mission.frequency = updates.frequency;
      }
      if (typeof updates.requiresApproval === 'boolean') {
        mission.requiresApproval = updates.requiresApproval;
      }
      if (updates.childId) {
        mission.childId = updates.childId;
      }
      if (updates.status === 'active' || updates.status === 'paused') {
        mission.status = updates.status;
      }
    });

    res.json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao atualizar missão.' });
  }
});

// ============================================================================
// 4.4. CONCLUSÃO DE MISSÕES E TRANSAÇÕES DE ESTRELAS ATÔMICAS
// ============================================================================

app.post('/api/missions/:missionId/complete', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { missionId } = req.params;
    const { childId, dateKey } = req.body as { childId?: string; dateKey?: string };
    const targetDate = dateKey || getTodayDateKey();

    if (!childId) {
      res.status(400).json({ error: 'Selecione qual criança está concluindo a missão.' });
      return;
    }

    await dbStore.transact((db) => {
      const mission = db.missions.find((m) => m.id === missionId && m.familyId === familyId);
      if (!mission) {
        throw new Error('Missão não encontrada.');
      }
      if (mission.status !== 'active') {
        throw new Error('Esta missão está pausada no momento.');
      }

      const child = db.children.find((c) => c.id === childId && c.familyId === familyId);
      if (!child || child.status !== 'active') {
        throw new Error('Perfil infantil inválido ou arquivado.');
      }

      if (mission.childId !== 'all' && mission.childId !== child.id) {
        throw new Error('Esta missão pertence a outro perfil infantil.');
      }

      if (hasDuplicateCompletionForDate(db.completions, mission.id, child.id, targetDate)) {
        throw new Error('Esta missão já foi concluída hoje! Não é possível ganhar estrelas duplicadas.');
      }

      const now = new Date().toISOString();
      const completionId = `comp-${crypto.randomUUID().slice(0, 8)}`;
      const initialStatus = mission.requiresApproval ? 'pending_approval' : 'approved';

      const completion: MissionCompletion = {
        id: completionId,
        familyId,
        missionId: mission.id,
        childId: child.id,
        dateKey: targetDate,
        status: initialStatus,
        starsAwarded: mission.starsReward,
        completedAt: now,
        reviewedAt: initialStatus === 'approved' ? now : undefined
      };

      db.completions.push(completion);

      // Se não exige aprovação dos pais, credita as estrelas imediatamente na mesma transação atômica
      if (initialStatus === 'approved' && !hasStarRewardForCompletion(db.transactions, completionId)) {
        const tx: StarTransaction = {
          id: `tx-${crypto.randomUUID().slice(0, 8)}`,
          familyId,
          childId: child.id,
          type: 'mission_reward',
          amount: mission.starsReward,
          description: `Missão concluída: ${mission.title}`,
          referenceId: completionId,
          createdAt: now
        };
        db.transactions.push(tx);
      }
    });

    res.status(201).json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao concluir missão.' });
  }
});

app.post('/api/completions/:completionId/review', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { completionId } = req.params;
    const { decision, reviewNote } = req.body as {
      decision?: 'approved' | 'rejected';
      reviewNote?: string;
    };

    if (decision !== 'approved' && decision !== 'rejected') {
      res.status(400).json({ error: 'Decisão inválida. Escolha aprovar ou recusar.' });
      return;
    }

    await dbStore.transact((db) => {
      const completion = db.completions.find((c) => c.id === completionId && c.familyId === familyId);
      if (!completion) {
        throw new Error('Registro de conclusão não encontrado.');
      }
      if (completion.status !== 'pending_approval') {
        throw new Error('Esta missão já foi avaliada anteriormente.');
      }

      const mission = db.missions.find((m) => m.id === completion.missionId && m.familyId === familyId);
      const now = new Date().toISOString();

      completion.status = decision;
      completion.reviewedAt = now;
      completion.reviewNote = reviewNote ? reviewNote.trim() : undefined;

      if (decision === 'approved' && !hasStarRewardForCompletion(db.transactions, completion.id)) {
        const tx: StarTransaction = {
          id: `tx-${crypto.randomUUID().slice(0, 8)}`,
          familyId,
          childId: completion.childId,
          type: 'mission_reward',
          amount: completion.starsAwarded,
          description: `Missão aprovada: ${mission ? mission.title : 'Missão do dia'}`,
          referenceId: completion.id,
          createdAt: now
        };
        db.transactions.push(tx);
      }
    });

    res.json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao avaliar missão.' });
  }
});

// ============================================================================
// 4.5. RECOMPENSAS E RESGATES ATÔMICOS
// ============================================================================

app.post('/api/rewards', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { title, description, icon, costStars, authorizedChildId, redemptionLimit } = req.body as {
      title?: string;
      description?: string;
      icon?: string;
      costStars?: number;
      authorizedChildId?: string;
      redemptionLimit?: number;
    };

    if (!title || title.trim().length < 3) {
      res.status(400).json({ error: 'Informe o nome da recompensa (mínimo de 3 caracteres).' });
      return;
    }

    const cost = Number(costStars);
    if (!Number.isFinite(cost) || cost < 1 || cost > 1000) {
      res.status(400).json({ error: 'O custo da recompensa deve ser entre 1 e 1000 estrelas.' });
      return;
    }

    await dbStore.transact((db) => {
      const reward: Reward = {
        id: `rew-${crypto.randomUUID().slice(0, 8)}`,
        familyId,
        authorizedChildId: authorizedChildId || 'all',
        title: title.trim(),
        description: (description || '').trim(),
        icon: icon || 'gift',
        costStars: Math.round(cost),
        available: true,
        redemptionLimit:
          redemptionLimit && Number(redemptionLimit) > 0 ? Math.round(Number(redemptionLimit)) : undefined,
        redemptionsCount: 0,
        createdAt: new Date().toISOString()
      };
      db.rewards.push(reward);
    });

    res.status(201).json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao cadastrar recompensa.' });
  }
});

app.patch('/api/rewards/:rewardId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { rewardId } = req.params;
    const updates = req.body as Partial<Reward>;

    await dbStore.transact((db) => {
      const reward = db.rewards.find((r) => r.id === rewardId && r.familyId === familyId);
      if (!reward) {
        throw new Error('Recompensa não encontrada.');
      }

      if (typeof updates.title === 'string' && updates.title.trim().length >= 3) {
        reward.title = updates.title.trim();
      }
      if (typeof updates.description === 'string') {
        reward.description = updates.description.trim();
      }
      if (typeof updates.icon === 'string') {
        reward.icon = updates.icon;
      }
      if (updates.costStars !== undefined) {
        const cost = Number(updates.costStars);
        if (!Number.isFinite(cost) || cost < 1) {
          throw new Error('O custo em estrelas deve ser maior que zero.');
        }
        reward.costStars = Math.round(cost);
      }
      if (typeof updates.available === 'boolean') {
        reward.available = updates.available;
      }
      if (updates.authorizedChildId) {
        reward.authorizedChildId = updates.authorizedChildId;
      }
    });

    res.json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao atualizar recompensa.' });
  }
});

app.post('/api/rewards/:rewardId/redeem', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { rewardId } = req.params;
    const { childId } = req.body as { childId?: string };

    if (!childId) {
      res.status(400).json({ error: 'Selecione a criança para solicitar o resgate.' });
      return;
    }

    await dbStore.transact((db) => {
      const reward = db.rewards.find((r) => r.id === rewardId && r.familyId === familyId);
      if (!reward) throw new Error('Recompensa não encontrada.');

      const child = db.children.find((c) => c.id === childId && c.familyId === familyId);
      if (!child) throw new Error('Perfil infantil não encontrado.');

      const currentBalance = calculateChildStarBalance(db.transactions, child.id, familyId);
      const validation = validateRewardRedemptionRequest({
        reward,
        child,
        familyId,
        currentBalance
      });

      if (!validation.allowed) {
        throw new Error(validation.reason || 'Não foi possível solicitar o resgate.');
      }

      const now = new Date().toISOString();
      const redemptionId = `red-${crypto.randomUUID().slice(0, 8)}`;

      const redemption: RewardRedemption = {
        id: redemptionId,
        familyId,
        rewardId: reward.id,
        childId: child.id,
        rewardTitle: reward.title,
        costStars: reward.costStars,
        status: 'requested',
        requestedAt: now,
        updatedAt: now
      };

      db.redemptions.push(redemption);
      reward.redemptionsCount += 1;

      const debitTx: StarTransaction = {
        id: `tx-${crypto.randomUUID().slice(0, 8)}`,
        familyId,
        childId: child.id,
        type: 'reward_redemption',
        amount: -reward.costStars,
        description: `Solicitação de resgate: ${reward.title}`,
        referenceId: redemptionId,
        createdAt: now
      };

      db.transactions.push(debitTx);
    });

    res.status(201).json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao solicitar resgate.' });
  }
});

app.post('/api/redemptions/:redemptionId/status', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const familyId = req.familyId!;
    const { redemptionId } = req.params;
    const { nextStatus, responseNote } = req.body as {
      nextStatus?: RedemptionStatus;
      responseNote?: string;
    };

    if (!nextStatus) {
      res.status(400).json({ error: 'Informe o novo estado do resgate.' });
      return;
    }

    await dbStore.transact((db) => {
      const redemption = db.redemptions.find((r) => r.id === redemptionId && r.familyId === familyId);
      if (!redemption) {
        throw new Error('Solicitação de resgate não encontrada.');
      }

      const transition = evaluateRedemptionTransition(redemption.status, nextStatus);
      if (!transition.valid) {
        throw new Error(transition.reason || 'Transição de estado inválida.');
      }

      const now = new Date().toISOString();
      redemption.status = nextStatus;
      redemption.updatedAt = now;
      if (responseNote) {
        redemption.responseNote = responseNote.trim();
      }

      if (transition.shouldRefundStars) {
        const alreadyRefunded = db.transactions.some(
          (tx) => tx.type === 'redemption_refund' && tx.referenceId === redemption.id
        );
        if (!alreadyRefunded) {
          db.transactions.push({
            id: `tx-${crypto.randomUUID().slice(0, 8)}`,
            familyId,
            childId: redemption.childId,
            type: 'redemption_refund',
            amount: redemption.costStars,
            description: `Estorno de estrelas (${nextStatus === 'rejected' ? 'resgate recusado' : 'resgate cancelado'}): ${redemption.rewardTitle}`,
            referenceId: redemption.id,
            createdAt: now
          });

          const reward = db.rewards.find((r) => r.id === redemption.rewardId && r.familyId === familyId);
          if (reward && reward.redemptionsCount > 0) {
            reward.redemptionsCount -= 1;
          }
        }
      }
    });

    res.json({ snapshot: buildFamilySnapshot(familyId) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao atualizar resgate.' });
  }
});

// ============================================================================
// 5. PLANOS E MONETIZAÇÃO (PREPARAÇÃO STRIPE REAL, SEM FALSOS APROVADOS)
// ============================================================================

app.post('/api/billing/checkout-session', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { cycle } = req.body as { cycle?: 'monthly' | 'yearly' };
  const billingCycle = cycle === 'yearly' ? 'yearly' : 'monthly';

  if (!isStripeConfigured()) {
    res.status(200).json({
      configured: false,
      error:
        'Provedor de pagamentos (Stripe) ainda não configurado neste ambiente. Conforme as diretrizes de segurança, pagamentos aprovados não são simulados e o aplicativo permanece 100% funcional no Plano Gratuito.',
      missingEnvVars: [
        'STRIPE_SECRET_KEY',
        'STRIPE_WEBHOOK_SECRET',
        billingCycle === 'yearly' ? 'STRIPE_PRICE_YEARLY_ID' : 'STRIPE_PRICE_MONTHLY_ID'
      ],
      selectedPlan: {
        cycle: billingCycle,
        priceBrl:
          billingCycle === 'yearly'
            ? PLAN_CONFIGS.premium.yearlyPriceBrl
            : PLAN_CONFIGS.premium.monthlyPriceBrl
      }
    });
    return;
  }

  res.json({
    configured: true,
    checkoutUrl: `${process.env.APP_URL || 'http://localhost:3000'}/?checkout=ready`
  });
});

// Endpoint preparado para validação de Webhooks assinados do Stripe no servidor
app.post('/api/billing/webhook', (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret || !signature) {
    res.status(400).json({
      error: 'Webhook Stripe rejeitado: cabeçalho stripe-signature ou STRIPE_WEBHOOK_SECRET ausente.'
    });
    return;
  }

  res.json({ received: true });
});

// ============================================================================
// INICIALIZAÇÃO DO SERVIDOR EXPRESS + VITE
// ============================================================================

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rotina Mágica rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
