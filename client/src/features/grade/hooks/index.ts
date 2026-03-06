import { useQuery } from '@tanstack/react-query'
import { obterGradeBootstrap, obterGradePorPrograma } from '@/features/grade/services'

export const useGradeBootstrapQuery = (uspNumber: string | null) => {
  return useQuery({
    queryKey: ['grade', 'bootstrap', uspNumber],
    queryFn: () => obterGradeBootstrap(uspNumber ?? ''),
    enabled: Boolean(uspNumber),
    staleTime: 1000 * 60 * 10,
  })
}

export const useGradeProgramaQuery = (uspNumber: string | null, codpgm: string | null) => {
  return useQuery({
    queryKey: ['grade', 'programa', uspNumber, codpgm],
    queryFn: () => obterGradePorPrograma(uspNumber ?? '', codpgm ?? ''),
    enabled: Boolean(uspNumber) && Boolean(codpgm),
    staleTime: 1000 * 60 * 2,
  })
}
