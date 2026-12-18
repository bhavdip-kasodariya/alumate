import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { initI18n } from '@/i18n';
import { QuotationDoneScreen } from '@/features/quotations/screens/QuotationDoneScreen';
import { QuotationFormScreen } from '@/features/quotations/screens/QuotationFormScreen';
import * as customersApi from '@/features/customers/api';
import * as quotationsApi from '@/features/quotations/api';
import * as pdf from '@/core/pdf/pdfService';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useProfileStore } from '@/store/profileStore';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { useSettingsStore } from '@/store/settingsStore';
import {
  sampleQuotation,
  categories,
  itemsFor,
} from '../../support/quotations';

const mockNavigate = jest.fn();
const mockDispatch = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: jest.fn(),
    dispatch: mockDispatch,
  }),
  StackActions: {
    replace: (name: string, params: unknown) => ({
      type: 'REPLACE',
      name,
      params,
    }),
    popToTop: () => ({ type: 'POP_TO_TOP' }),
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
jest.mock('@/core/pdf/pdfService');

const customers = customersApi as jest.Mocked<typeof customersApi>;
const quotations = quotationsApi as jest.Mocked<typeof quotationsApi>;
const pdfService = pdf as jest.Mocked<typeof pdf>;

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
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());
const press = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  act(async () => {
    r.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });
const type = (
  r: ReactTestRenderer.ReactTestRenderer,
  label: string,
  value: string,
) =>
  act(async () => {
    r.root
      .findAll(
        n => n.props.accessibilityLabel === label && n.props.onChangeText,
      )[0]
      .props.onChangeText(value);
  });

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
  act(() => {
    useSettingsStore.getState().setLanguage('en');
    useConfigStore.setState({
      status: 'ready',
      categories,
      invalid: [],
      fromCache: false,
    });
    useCalculatorStore.getState().reset();
    useCalculatorStore.getState().replaceAll({
      [categories[0].key]: itemsFor(categories[0]),
    });
    useQuotationDraftStore
      .getState()
      .startNew({ terms: '', pdfLanguage: 'en' });
    useProfileStore.setState({
      status: 'ready',
      profile: { businessName: 'Shree' } as never,
    });
  });
  customers.saveCustomer.mockResolvedValue({
    id: 'cust-1',
    name: 'Ramesh Patel',
    phone: '98250',
    email: '',
    address: '',
    notes: '',
  });
  quotations.saveQuotation.mockResolvedValue({
    id: 'q-1',
    number: 'QT-0001',
    status: 'completed',
  });
});

describe('Customer and finish screen', () => {
  it('"Save for later" saves a draft and opens the done screen', async () => {
    quotations.saveQuotation.mockResolvedValue({
      id: 'q-1',
      number: 'QT-0001',
      status: 'draft',
    });
    const r = await render(<QuotationFormScreen />);
    await press(r, 'Save for later');
    expect(quotations.saveQuotation).toHaveBeenCalledTimes(1);
    expect(quotations.saveQuotation.mock.calls[0][2]).toBe('draft');
    const action = mockDispatch.mock.calls[0][0];
    expect(action).toMatchObject({ name: 'QuotationDone' });
    expect(action.params).toMatchObject({ quotationId: 'q-1', final: false });
  });

  it('a draft needs no customer at all', async () => {
    quotations.saveQuotation.mockResolvedValue({
      id: 'q-1',
      number: 'QT-0001',
      status: 'draft',
    });
    const r = await render(<QuotationFormScreen />);
    await press(r, 'Save for later');
    expect(customers.saveCustomer).not.toHaveBeenCalled();
  });

  it('finishing without a customer name shows a message next to the field and saves nothing', async () => {
    const r = await render(<QuotationFormScreen />);
    await press(r, 'Finish and get PDF');
    expect(text(r)).toContain("Enter the customer's name to finish.");
    expect(quotations.saveQuotation).not.toHaveBeenCalled();
  });

  it('a typed customer is saved to Customers first and linked to the quotation', async () => {
    const r = await render(<QuotationFormScreen />);
    await type(r, 'Customer name', 'Ramesh Patel');
    await type(r, 'Phone (optional)', '98250');
    await press(r, 'Finish and get PDF');
    // The confirmation dialog appears with its own "Finish and get PDF" button (listed before the footer's).
    await act(async () => {
      r.root
        .findAll(
          n =>
            n.props.accessibilityLabel === 'Finish and get PDF' &&
            n.props.onPress,
        )[0]
        .props.onPress();
    });
    expect(customers.saveCustomer).toHaveBeenCalledTimes(1);
    expect(customers.saveCustomer.mock.calls[0][1]).toMatchObject({
      name: 'Ramesh Patel',
      phone: '98250',
    });
    const [, quotation, status] = quotations.saveQuotation.mock.calls[0];
    expect(status).toBe('completed');
    expect(quotation.customerId).toBe('cust-1');
    expect(mockDispatch.mock.calls[0][0].params).toMatchObject({
      final: true,
      number: 'QT-0001',
      customerName: 'Ramesh Patel',
    });
  });

  it('clears the working items after saving so the next quotation starts empty', async () => {
    quotations.saveQuotation.mockResolvedValue({
      id: 'q-1',
      number: 'QT-0001',
      status: 'draft',
    });
    const r = await render(<QuotationFormScreen />);
    await press(r, 'Save for later');
    expect(useCalculatorStore.getState().itemsByCategory).toEqual({});
  });

  it('a failed save keeps everything and says so', async () => {
    quotations.saveQuotation.mockRejectedValue(new Error('offline'));
    const r = await render(<QuotationFormScreen />);
    await press(r, 'Save for later');
    expect(text(r)).toContain('Could not save the quotation');
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(
      Object.keys(useCalculatorStore.getState().itemsByCategory),
    ).not.toHaveLength(0);
  });

  it('a saved customer picked earlier is used without creating another', async () => {
    quotations.saveQuotation.mockResolvedValue({
      id: 'q-1',
      number: 'QT-0001',
      status: 'draft',
    });
    act(() => {
      useQuotationDraftStore.getState().setCustomer('cust-9', {
        name: 'Old Customer',
        phone: '1',
        email: '',
        address: '',
      });
    });
    const r = await render(<QuotationFormScreen />);
    expect(text(r)).toContain('Old Customer');
    await press(r, 'Save for later');
    expect(customers.saveCustomer).not.toHaveBeenCalled();
    expect(quotations.saveQuotation.mock.calls[0][1].customerId).toBe('cust-9');
  });
});

describe('Done screen', () => {
  const finalRoute = {
    params: {
      quotationId: 'q-1',
      number: 'QT-0001',
      total: 45488.88,
      customerName: 'Ramesh Patel',
      final: true,
    },
  };

  it('offers labelled Share, Download and View buttons for a finished quotation', async () => {
    const r = await render(<QuotationDoneScreen route={finalRoute as never} />);
    expect(text(r)).toContain('Your quotation is ready');
    expect(text(r)).toContain('QT-0001');
    for (const label of ['Share PDF', 'Download PDF', 'View PDF']) {
      expect(
        r.root.findAll(
          n => n.props.accessibilityLabel === label && n.props.onPress,
        ).length,
      ).toBeGreaterThan(0);
    }
  });

  it('Share builds the PDF from the saved quotation, shares it, then removes the temp file', async () => {
    quotations.getQuotation.mockResolvedValue(sampleQuotation());
    pdfService.generateQuotationPdf.mockResolvedValue({
      filePath: '/tmp/x.pdf',
      fileName: 'QT-0001',
    });
    const r = await render(<QuotationDoneScreen route={finalRoute as never} />);
    await press(r, 'Share PDF');
    expect(pdfService.generateQuotationPdf).toHaveBeenCalled();
    expect(pdfService.sharePdf).toHaveBeenCalledWith('/tmp/x.pdf', 'QT-0001');
    expect(pdfService.discardPdf).toHaveBeenCalledWith('/tmp/x.pdf');
  });

  it('Download reports success, and a failure shows a friendly message', async () => {
    quotations.getQuotation.mockResolvedValue(sampleQuotation());
    pdfService.generateQuotationPdf.mockResolvedValue({
      filePath: '/tmp/x.pdf',
      fileName: 'QT-0001',
    });
    pdfService.downloadPdf.mockResolvedValue('saved');
    const r = await render(<QuotationDoneScreen route={finalRoute as never} />);
    await press(r, 'Download PDF');
    expect(text(r)).toContain('Saved to your Downloads folder');
    pdfService.downloadPdf.mockRejectedValue(new Error('x'));
    await press(r, 'Download PDF');
    expect(text(r)).toContain('PDF');
  });

  it('a draft shows no PDF buttons, only the way back to its list', async () => {
    const r = await render(
      <QuotationDoneScreen
        route={{ params: { ...finalRoute.params, final: false } } as never}
      />,
    );
    expect(text(r)).toContain('Saved for later');
    expect(
      r.root.findAll(
        n => n.props.accessibilityLabel === 'Share PDF' && n.props.onPress,
      ),
    ).toHaveLength(0);
    await press(r, 'Go to my quotations');
    expect(mockNavigate).toHaveBeenCalledWith('Main', {
      screen: 'Quotations',
    });
  });
});
