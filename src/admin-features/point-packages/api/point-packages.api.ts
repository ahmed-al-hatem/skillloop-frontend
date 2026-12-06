import { api } from '@/shared/api/client';
import { listSchema } from '@/shared/api/types';
import {
  AdminPointPackageSchema,
  PointPackageFormSchema,
  PointPackageUpdateSchema,
  type PointPackageFormValues,
  type PointPackageUpdate,
} from '../point-package.schema';

const base = '/admin/point-packages';
const list = listSchema(AdminPointPackageSchema);

export async function listPointPackages() {
  return list.parse((await api.get(base)).data).data;
}

export async function createPointPackage(values: PointPackageFormValues) {
  return AdminPointPackageSchema.parse(
    (await api.post(base, PointPackageFormSchema.parse(values))).data,
  );
}

export async function updatePointPackage(id: string, values: PointPackageUpdate) {
  return AdminPointPackageSchema.parse(
    (await api.patch(`${base}/${id}`, PointPackageUpdateSchema.parse(values))).data,
  );
}
