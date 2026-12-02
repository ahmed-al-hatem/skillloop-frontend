import type { Skill } from '../schemas/profile.schema';

/** The skill's name: the custom name for «أخرى», else the category. */
export const skillName = (skill: Skill) => skill.customName ?? skill.category.nameAr;
