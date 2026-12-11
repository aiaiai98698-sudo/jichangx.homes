import brands from './generated/brands-ui.json';
import plansData from './generated/plans-ui.json';
import affiliateLinks from '../../../data/affiliate-links.json';
import evidence from '../../../data/evidence.json';
import dataConflicts from '../../../data/data-conflicts.json';

export const siteData = {
  brands,
  plansData,
  affiliateLinks,
  evidence,
  dataConflicts,
};

export function getBrandById(brandId: string) {
  return brands.find((b) => b.brandId === brandId) || null;
}

export function getPlansByBrand(brandId: string) {
  return plansData.plans.filter((p) => p.brandId === brandId);
}

export function getFixedPlansByBrand(brandId: string) {
  const brand = getBrandById(brandId);
  if (!brand) return [];
  return brand.fixedPlanIds
    .map((id) => plansData.plans.find((p) => p.planId === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
}

export function getAffiliateByBrand(brandId: string) {
  return affiliateLinks.find((a) => a.brandId === brandId) || null;
}

export function getEvidenceByBrand(brandId: string) {
  return evidence.images.filter((e) => e.brandId === brandId);
}

export function formatCycleLabel(cycle: string | null | undefined): string {
  const map: Record<string, string> = {
    monthly: '月付',
    quarterly: '季付',
    semiannual: '半年付',
    yearly: '年付',
    multiyear: '多年付',
    one_time: '一次性',
    free: '免费档',
    daily: '日/临时',
    unknown: '周期未知',
  };
  return map[cycle || 'unknown'] || cycle || '未知';
}

export function formatDateYmd(value: string | null | undefined): string {
  if (!value) return '日期未知';
  const m = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : String(value);
}
