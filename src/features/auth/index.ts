// Public API of the auth feature. Other code imports ONLY from '@/features/auth'.
export {
  registerAuthInterceptors,
  restoreAuthSession,
  type AuthInterceptorOptions,
} from './api/auth.interceptors';
export {
  meQueryKey,
  useAddPhone,
  useCurrentUser,
  useForgotPassword,
  useGoogleLogin,
  useLogin,
  useLogout,
  useRegister,
  useResendVerification,
  useResetPassword,
  useVerifyEmail,
} from './api/auth.queries';
export {
  AddPhoneRequestSchema,
  ForgotPasswordRequestSchema,
  LoginRequestSchema,
  MeSchema,
  NewPasswordSchema,
  PASSWORD_MAX,
  PASSWORD_MIN,
  PHONE_PATTERN,
  RegisterRequestSchema,
  ResetPasswordRequestSchema,
  RoleSchema,
  type AddPhoneRequest,
  type ForgotPasswordRequest,
  type LoginRequest,
  type Me,
  type RegisterRequest,
  type ResetPasswordRequest,
  type Role,
} from './schemas/auth.schema';
export { AccountStatusBanner } from './components/AccountStatusBanner';
export {
  AuthBrandPanel,
  type AuthBrandPanelProps,
  type AuthHero,
  type AuthRouteHandle,
} from './components/AuthBrandPanel';
export { AuthLogo, type AuthLogoProps } from './components/AuthLogo';
export { AuthTerms, type AuthTermsProps } from './components/AuthTerms';
export {
  LoginRequiredDialog,
  type LoginRequiredCopy,
  type LoginRequiredDialogProps,
} from './components/LoginRequiredDialog';
export {
  LogoutConfirmDialog,
  type LogoutConfirmDialogProps,
} from './components/LogoutConfirmDialog';
export { clearWelcomePending, readWelcomePending } from './lib/welcomePending';
export { useProtectedActionError } from './hooks/useProtectedActionError';
export { useRequireAuth } from './hooks/useRequireAuth';
export { RedirectIfAuthed } from './components/RedirectIfAuthed';
export { RequireAuth } from './components/RequireAuth';
export {
  WelcomePointsDialog,
  type WelcomePointsDialogProps,
} from './components/WelcomePointsDialog';
export { authRoutes } from './routes';
