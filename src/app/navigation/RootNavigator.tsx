import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ForgotPasswordScreen } from '@/features/auth/screens/ForgotPasswordScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { HomeScreen } from '@/features/dashboard/screens/HomeScreen';
import { CustomersScreen } from '@/features/customers/screens/CustomersScreen';
import { CategoriesScreen } from '@/features/categories/screens/CategoriesScreen';
import { DesignsScreen } from '@/features/categories/screens/DesignsScreen';
import { MeasurementsScreen } from '@/features/calculator/screens/MeasurementsScreen';
import { SummaryScreen } from '@/features/calculator/screens/SummaryScreen';
import { CategoryRatesScreen } from '@/features/materials/screens/CategoryRatesScreen';
import { CustomerDetailScreen } from '@/features/customers/screens/CustomerDetailScreen';
import { CustomerFormScreen } from '@/features/customers/screens/CustomerFormScreen';
import { CustomerPickerScreen } from '@/features/customers/screens/CustomerPickerScreen';
import { PdfPreviewScreen } from '@/features/quotations/screens/PdfPreviewScreen';
import { QuotationDetailScreen } from '@/features/quotations/screens/QuotationDetailScreen';
import { QuotationFormScreen } from '@/features/quotations/screens/QuotationFormScreen';
import { CategoryEditScreen } from '@/features/categories/screens/CategoryEditScreen';
import { ManageCategoriesScreen } from '@/features/categories/screens/ManageCategoriesScreen';
import { ProfileScreen } from '@/features/settings/screens/ProfileScreen';
import { YourQuotationScreen } from '@/features/calculator/screens/YourQuotationScreen';
import { QuotationDoneScreen } from '@/features/quotations/screens/QuotationDoneScreen';
import { BusinessSettingsScreen } from '@/features/settings/screens/BusinessSettingsScreen';
import { RatesScreen } from '@/features/materials/screens/RatesScreen';
import { QuotationsScreen } from '@/features/quotations/screens/QuotationsScreen';
import { ComponentShowcaseScreen } from '@/features/settings/screens/ComponentShowcaseScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { SplashScreen } from '@/features/auth/screens/SplashScreen';
import {
  useIsAuthLoading,
  useIsSignedIn,
  useIsSignedOut,
} from '@/store/authStore';
import { AppTabBar } from './AppTabBar';

const MainTabs = createBottomTabNavigator({
  tabBar: props => <AppTabBar {...props} />,
  screenOptions: { headerShown: false },
  screens: {
    Home: HomeScreen,
    Quotations: QuotationsScreen,
    Customers: CustomersScreen,
    Settings: SettingsScreen,
  },
});

const RootStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  groups: {
    // Shown while the stored session is being restored (avoids a screen-less navigator).
    Loading: {
      if: useIsAuthLoading,
      screens: { Splash: SplashScreen },
    },
    // Screens are mounted only for the matching auth state, so the back stack
    // never exposes signed-in screens after logout.
    SignedIn: {
      if: useIsSignedIn,
      screens: {
        Main: MainTabs,
        Categories: CategoriesScreen,
        Designs: DesignsScreen,
        Measurements: MeasurementsScreen,
        YourQuotation: YourQuotationScreen,
        Summary: SummaryScreen,
        Rates: RatesScreen,
        CategoryRates: CategoryRatesScreen,
        CustomerDetail: CustomerDetailScreen,
        CustomerForm: CustomerFormScreen,
        CustomerPicker: CustomerPickerScreen,
        QuotationForm: QuotationFormScreen,
        QuotationDone: QuotationDoneScreen,
        QuotationDetail: QuotationDetailScreen,
        PdfPreview: PdfPreviewScreen,
        BusinessSettings: BusinessSettingsScreen,
        Profile: ProfileScreen,
        ManageCategories: ManageCategoriesScreen,
        CategoryEdit: CategoryEditScreen,
        ComponentShowcase: ComponentShowcaseScreen,
      },
    },
    SignedOut: {
      if: useIsSignedOut,
      screens: {
        Login: LoginScreen,
        Register: RegisterScreen,
        ForgotPassword: ForgotPasswordScreen,
      },
    },
  },
});

export const Navigation = createStaticNavigation(RootStack);

type RootStackType = typeof RootStack;

// Static API typing: makes useNavigation().navigate('...') type-safe.
declare module '@react-navigation/native' {
  interface RootNavigator extends RootStackType {}
}
