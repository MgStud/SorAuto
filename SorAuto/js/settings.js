/* js/settings.js
   Easy-to-edit settings for SorAuto.
   IMPORTANT: This file contains client-side credentials for convenience.
   Edit allowedUsers to add the family members who can login.
   Do NOT use real secure passwords in public deployments.
*/

window.SorAutoSettings = {
  site: {
    title: 'SorAuto',
    contact: 'SorAutoMd@gmail.com / +373 600 00000',
    defaultCurrency: 'MDL',
    locale: 'ro'
  },

  // Allowed users for admin access.
  // Only the main admin can create listings, all others are viewers only.
  // All registered users and predefined users (except admin) have canPost: false by default.
  allowedUsers: [
    { email: 'SorAutoMd@gmail.com', password: '!GSANR12!', name: 'SorAuto Admin', canPost: true },
    { email: 'test@test.com', password: 'test123', name: 'Test User', canPost: true }
  ],

  // Where the site expects the published JSON on the hosted site.
  // On GitHub Pages / Netlify, replace this file under `data/listings.json`.
  // For local development, set to null to use localStorage only
  dataPath: null // 'data/listings.json' for production
};
