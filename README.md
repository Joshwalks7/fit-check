# FitCheck

FitCheck is a mobile and web app focused on helping college students manage their wardrobe, document outfits, get inspired by the community, and browse the marketplace.

## Instructions for Build and Use

Steps to build and/or run the software:

1. Install Node.js and npm.
2. Clone the repository and install the project dependencies:

   ```bash
   git clone https://github.com/Joshwalks7/fit-check.git
   cd fit-check
   npm install
   ```

3. Create a `.env` file in the project root and add the Supabase project URL and publishable key:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

4. Start the Expo development server:

   ```bash
   npm run dev
   ```

5. Use the Expo terminal options or run one of these commands to open the app:

   ```bash
   npm run android
   npm run ios
   npm run web
   ```

Instructions for using the software:

1. Create an account or sign in with email/password or Google.
2. Add clothing items to the closet, including photos and item details.
3. Document an outfit from the Fit of the Day feature. The AI can suggest matching closet items, but the user reviews the suggestions before saving.
4. Visit the Community tab to share outfits, view posts, like posts, comment, and follow users.
5. Visit the Marketplace to browse listings, create a listing, and message other users.

The app requires a configured Supabase project for authentication, database, and storage. The Gemini API key is stored as a Supabase Edge Function secret and is never placed in the client app.

## Development Environment

To recreate the development environment, install the following software and libraries:

* Node.js and npm
* Git
* Expo SDK 58
* React 19
* React Native 0.88
* React Native Web
* A Supabase project with the project SQL files configured
* Expo Go, an Android emulator, an iOS simulator, or a web browser for testing

The project uses Expo so the same React Native codebase can run on Android, iOS, and the web. Supabase provides authentication, PostgreSQL database access, storage, and Edge Functions. Gemini is used by the Edge Function for outfit image analysis.

Run the linter with:

```bash
npm run lint
```

## Useful Websites to Learn More

We found these websites useful in developing this software:

* [Gemini AI Studio](https://aistudio.google.com/prompts/new_chat)
* [React Native Tutorial](https://reactnative.dev/docs/tutorial)

## Future Work

The following items we plan to fix, improve, and/or add to this project in the future:

* [ ] Improve the overall design of the site and continue refining the mobile layout.
* [ ] Improve fashion discovery and recommendations for students in Rexburg.
* [ ] Create a better algorithm for showing new community posts to users.
* [ ] Fix the marketplace listing form so item information can be autofilled where appropriate.
* [ ] Improve color-scheme accessibility and complete additional accessibility testing.
* [ ] Add a delete button for clothing items.
* [ ] Add image reporting and flagging for inappropriate marketplace or community content.
* [ ] Create a FitCheck logo and more complete visual branding.
* [ ] Create an admin view for reviewing flagged messages and managing permissions.
* [ ] Continue improving AI outfit matching using user-confirmed corrections.
