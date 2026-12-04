import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StoreBenefits } from './store-benefits';

describe('StoreBenefits', () => {
  let component: StoreBenefits;
  let fixture: ComponentFixture<StoreBenefits>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreBenefits],
    }).compileComponents();

    fixture = TestBed.createComponent(StoreBenefits);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
