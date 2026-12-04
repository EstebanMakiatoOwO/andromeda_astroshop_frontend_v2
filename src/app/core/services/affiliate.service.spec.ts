import { TestBed } from '@angular/core/testing';
import { AffiliateService } from './affiliate.service';

describe('AffiliateService', () => {
  let service: AffiliateService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AffiliateService);
  });

  it('remembers ?from= normalized to lowercase', () => {
    service.captureFromUrl('?from=%20Miguel%20');
    expect(service.currentCode()).toBe('miguel');
  });

  it('works alongside other query params', () => {
    service.captureFromUrl('?utm_source=ig&from=ana-lopez&x=1');
    expect(service.currentCode()).toBe('ana-lopez');
  });

  it('ignores invalid codes and keeps the previous one', () => {
    service.captureFromUrl('?from=miguel');
    service.captureFromUrl('?from=ana%20l%C3%B3pez');
    service.captureFromUrl('?from=');
    expect(service.currentCode()).toBe('miguel');
  });

  it('the last valid link wins', () => {
    service.captureFromUrl('?from=miguel');
    service.captureFromUrl('?from=ana');
    expect(service.currentCode()).toBe('ana');
  });

  it('expires after 30 days', () => {
    service.captureFromUrl('?from=miguel');
    const stored = JSON.parse(localStorage.getItem('astroshop_affiliate')!);
    localStorage.setItem('astroshop_affiliate', JSON.stringify({ ...stored, expiresAt: Date.now() - 1 }));
    expect(service.currentCode()).toBeNull();
    expect(localStorage.getItem('astroshop_affiliate')).toBeNull();
  });

  it('returns null with nothing stored or corrupted storage', () => {
    expect(service.currentCode()).toBeNull();
    localStorage.setItem('astroshop_affiliate', '{no es json');
    expect(service.currentCode()).toBeNull();
  });
});
