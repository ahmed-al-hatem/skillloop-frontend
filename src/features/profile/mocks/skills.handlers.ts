import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import { apiError, withScenario } from '@/mocks/utils';
import { AddSkillRequestSchema, MAX_SKILLS_PER_KIND } from '../schemas/skill.schema';
import { mockSkills, skillCategories } from './skills.data';

/** Member id from a valid fake access token `mock-access.<userId>.<expiresAtMs>` (see auth mocks). */
function userIdFromRequest(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const [kind, userId, expiresAt] = token.split('.');
  if (kind !== 'mock-access' || Number(expiresAt) < Date.now()) return undefined;
  return userId;
}

const fieldError = (field: string, message: string) =>
  apiError('VALIDATION_ERROR', 400, [{ field, message }]);

/** `/me/skills` (SRS 5.3): 10 per kind, no same category twice per kind, «أخرى» needs a name. */
export const skillsHandlers = [
  http.get(`${env.API_URL}/me/skills`, async ({ request }) => {
    const { response, empty } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);
    return HttpResponse.json({ data: empty ? [] : (mockSkills[userId] ?? []) });
  }),

  http.post(`${env.API_URL}/me/skills`, async ({ request }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const parsed = AddSkillRequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return fieldError(issue.path.join('.'), issue.message);
    }
    const { kind, categoryId, customName } = parsed.data;
    const category = skillCategories.find((c) => c.id === categoryId);
    if (!category) return fieldError('categoryId', 'Category not found');
    if (category.isOther && !customName) return fieldError('customName', 'Required for Other');
    if (!category.isOther && customName) return fieldError('customName', 'Only for Other');

    const mine = (mockSkills[userId] ??= []).filter((skill) => skill.kind === kind);
    if (mine.length >= MAX_SKILLS_PER_KIND) return apiError('LIMIT_REACHED', 422);
    const duplicate = mine.some((skill) =>
      category.isOther
        ? skill.customName?.toLowerCase() === customName?.toLowerCase()
        : skill.category.id === categoryId,
    );
    if (duplicate) return apiError('ALREADY_EXISTS', 409);

    const skill = { id: crypto.randomUUID(), kind, category, customName: customName ?? null };
    mockSkills[userId].push(skill);
    return HttpResponse.json(skill, { status: 201 });
  }),

  http.delete(`${env.API_URL}/me/skills/:id`, async ({ request, params }) => {
    const { response } = await withScenario(request);
    if (response) return response;
    const userId = userIdFromRequest(request);
    if (!userId) return apiError('UNAUTHENTICATED', 401);

    const skills = mockSkills[userId] ?? [];
    const index = skills.findIndex((skill) => skill.id === params.id);
    if (index === -1) return apiError('NOT_FOUND', 404);
    skills.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
