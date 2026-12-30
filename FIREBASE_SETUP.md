# Enable Google accounts for Code with Vivek

The site remains usable in guest mode until a Firebase project is configured. No student data is transmitted in guest mode. Do not publish a real enabled configuration until Authentication, Firestore and these security rules are ready.

## Project owner setup

1. Open https://console.firebase.google.com/ with the Google account that owns the project. Create a project or select an existing one dedicated to this application. Do not enable paid services without owner approval.
2. Register a Web app (Project settings > Your apps > Web). Copy only the public web app config values `apiKey`, `authDomain`, `projectId`, `appId`. No service-account JSON, private key, password or OAuth client secret belongs in the public repository.
3. In Authentication > Sign-in method, enable Google and select the project support email. In Authentication > Settings > Authorized domains, add `vivekmanit642-sketch.github.io` (and localhost only if needed for development).
4. Create a Cloud Firestore database in production/locked mode. Select a region appropriate for the school's data residency requirements.
5. Publish the entire repository's `firestore.rules` in the Firestore Rules tab (or deploy `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID` after Firebase CLI login). Never use public/test-mode rules.
6. Update `public/firebase-config.json` with the four public config values and set `enabled` to true, then build and publish GitHub Pages. Test Google login with the teacher account and a separate student account.

## Teacher authorization

Log in with the chosen teacher Google account once, then find that verified Google user in Firebase Authentication > Users. Copy its **UID** and verify its email. In Firestore Console create a document at `admins/VERIFIED_TEACHER_UID` with field `email` (string) equal to the verified email. Refresh the website and open Profile. The server rules require both the Firebase UID grant and matching verified Google email. Clients cannot create admin grants. A profile name or entered email cannot award admin access.

## Testing and privacy

- Verify a normal student cannot list/read another student's document or create an admin grant; the teacher can read/list students but cannot change another student's records.
- Complete different activities on two authenticated devices, sync, and verify the merged completion flags. Guest progress stays separate unless the learner explicitly imports their own completion history.
- Sign out on shared devices. Account data may remain in the browser while unsynced; successful sign-out after cloud sync clears the local account cache. Do not use real student information until the project owner has verified access rules and communicated the privacy notice.
- Progress/certificates are self-reported educational records from the client, not independently proctored grades. An approved teacher may view student names, email and learning progress. The app requests no permission to read Gmail messages.
- Project configuration, Auth provider activation, Security Rules deployment and live Google login testing are mandatory before announcing cloud login as operational.

Official references:
- https://firebase.google.com/docs/web/setup
- https://firebase.google.com/docs/auth/web/google-signin
- https://firebase.google.com/docs/firestore/security/rules-conditions
