import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { initI18n } from '@/i18n';
import { CustomersScreen } from '@/features/customers/screens/CustomersScreen';
import { QuotationsScreen } from '@/features/quotations/screens/QuotationsScreen';
import * as customersApi from '@/features/customers/api';
import * as quotationsApi from '@/features/quotations/api';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useFocusEffect: (cb: () => void) => {
    const react = jest.requireActual('react');
    react.useEffect(cb, [cb]);
  },
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({}),
}));
jest.mock('@/features/customers/api');
jest.mock('@/features/quotations/api');

const customers = customersApi as jest.Mocked<typeof customersApi>;
const quotations = quotationsApi as jest.Mocked<typeof quotationsApi>;

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
async function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(element);
  });
  mounted.push(r);
  return r;
}
afterEach(() => act(() => mounted.splice(0).forEach(r => r.unmount())));
const buttons = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll(n => n.props.accessibilityLabel === label && n.props.onPress);

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
  customers.listCustomers.mockResolvedValue({
    items: [],
    hasMore: false,
  } as never);
  quotations.listQuotations.mockResolvedValue({
    items: [],
    hasMore: false,
  } as never);
});

describe('floating add buttons', () => {
  it('Quotations has a New quotation button floating at the bottom right', async () => {
    const r = await render(<QuotationsScreen />);
    const found = buttons(r, 'New quotation');
    expect(found.length).toBeGreaterThan(0);
    const style = [found[0].props.style({ pressed: false })].flat(3);
    expect(style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ position: 'absolute', bottom: 16 }),
      ]),
    );
  });

  it('Customers has an Add customer button and opens the form', async () => {
    const r = await render(<CustomersScreen />);
    const found = buttons(r, 'Add customer');
    expect(found.length).toBeGreaterThan(0);
    await act(async () => found[0].props.onPress());
    expect(mockNavigate).toHaveBeenCalledWith('CustomerForm', {});
  });

  it('New quotation starts the flow at the categories', async () => {
    const r = await render(<QuotationsScreen />);
    await act(async () => buttons(r, 'New quotation')[0].props.onPress());
    expect(mockNavigate).toHaveBeenCalledWith('Categories');
  });
});
