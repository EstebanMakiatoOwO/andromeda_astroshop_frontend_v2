import { brandLogo } from './brands-section.component';
import { Brand } from '../../../core/models/brand.model';

const brand: Brand = { id: 1, name: 'ZWO', description: '', logoUrl: 'zwo.png', darkLogoUrl: 'dark/zwo.webp' };

describe('brandLogo', () => {
  it('light mode: normal logo on a white tile', () => {
    expect(brandLogo(brand, false)).toEqual({ url: 'zwo.png', darkTile: false });
  });

  it('dark mode: dark logo on a black tile', () => {
    expect(brandLogo(brand, true)).toEqual({ url: 'dark/zwo.webp', darkTile: true });
  });

  it('dark mode without a dark logo keeps the normal logo on white', () => {
    expect(brandLogo({ ...brand, darkLogoUrl: null }, true)).toEqual({ url: 'zwo.png', darkTile: false });
    expect(brandLogo({ id: 2, name: 'X', description: '', logoUrl: null }, true)).toEqual({ url: null, darkTile: false });
  });
});
