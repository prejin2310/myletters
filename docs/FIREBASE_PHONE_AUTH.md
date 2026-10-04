# Firebase phone authentication

Phone sign-in uses the existing Firebase web app and Firebase Auth. The application does not store OTPs or compare codes locally.

Before testing or deploying, confirm in Firebase Console:

1. Authentication → Sign-in method → Phone is enabled.
2. Authentication → Settings → Authorized domains contains `localhost` and the production hostname (including any preview hostname used for testing).
3. Authentication → Settings → Phone numbers for testing contains any fictional numbers used in development, with the matching fictional code. Test numbers are supplied by Firebase; no test code is hardcoded in this project.
4. The Firebase project has SMS quota/billing configured for real numbers in the intended environment.

The UI normalizes Indian mobile input by removing spaces/hyphens and accepting a 10-digit number beginning with 6–9. Firebase receives the canonical `+91XXXXXXXXXX` form.

The production flow always uses Firebase `RecaptchaVerifier`, `signInWithPhoneNumber`, and the returned `ConfirmationResult`. Test numbers still go through the same application flow; Firebase handles the fictional verification without sending an SMS.
