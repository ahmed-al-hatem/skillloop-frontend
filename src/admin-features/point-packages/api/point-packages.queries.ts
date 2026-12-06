import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentsKeys } from '@/features/wallet';
import type { PointPackageFormValues, PointPackageUpdate } from '../point-package.schema';
import { createPointPackage, listPointPackages, updatePointPackage } from './point-packages.api';

const key = ['admin', 'point-packages'] as const;

export function useAdminPointPackages() {
  return useQuery({ queryKey: key, queryFn: listPointPackages });
}

type SaveRequest = { body: PointPackageFormValues } | { id: string; body: PointPackageUpdate };

export function useSavePointPackage() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveRequest) =>
      'id' in input ? updatePointPackage(input.id, input.body) : createPointPackage(input.body),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: key }),
        client.invalidateQueries({ queryKey: paymentsKeys.packages() }),
      ]);
    },
  });
}
