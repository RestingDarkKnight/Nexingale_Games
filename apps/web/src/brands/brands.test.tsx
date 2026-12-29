import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FIRMS, MakerFirms } from '@/journeys/maker/firms';
import { BANKS, EXAMPLES, FolioInside } from '@/journeys/portfolio/inside';
import { HOLDINGS } from '@/journeys/portfolio/maths';

import { BRANDS, brandOf, type BrandId } from './brands';

describe('brands', () => {
  it('gives each firm a logo or a reason for having none, never both', () => {
    for (const id of Object.keys(BRANDS) as BrandId[]) {
      const b = brandOf(id);
      expect(Boolean(b.logo) !== Boolean(b.plain), id).toBe(true);
      expect(b.url).toMatch(/^https:/);
    }
  });

  it('names every market maker and says that none is a partner', () => {
    render(<MakerFirms />);
    expect(screen.getAllByRole('link')).toHaveLength(FIRMS.length);
    expect(screen.getByRole('img', { name: 'Jane Street' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Citadel Securities' })).toBeNull();
    expect(screen.getAllByText('Citadel Securities').length).toBeGreaterThan(0);
    expect(screen.getByText(/None of these firms is a partner/)).toBeInTheDocument();
  });

  it('has examples for every holding and the right share for the banks', () => {
    expect(EXAMPLES).toHaveLength(HOLDINGS.length);
    expect(BANKS.reduce((s, b) => s + b.weight, 0)).toBeCloseTo(31.49, 6);
    render(<FolioInside names={HOLDINGS.map((h) => h.name)} />);
    expect(screen.getByText('31%')).toBeInTheDocument();
    expect(screen.getByText(/belong to none of them/)).toBeInTheDocument();
  });
});
