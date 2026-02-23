import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LinkedInStrategy } from 'passport-linkedin-oauth2';
import User from '../models/User.js';
import dotenv from 'dotenv';

// Load dotenv at the very beginning
dotenv.config({ path: '.env' });

// Get credentials from environment
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;

console.log('===========================================');
console.log('OAuth Configuration Status:');
console.log('Google Client ID:', GOOGLE_CLIENT_ID ? `${GOOGLE_CLIENT_ID.substring(0, 20)}...` : 'NOT SET');
console.log('Google Client Secret exists:', !!GOOGLE_CLIENT_SECRET);
console.log('LinkedIn Client ID:', LINKEDIN_CLIENT_ID ? `${LINKEDIN_CLIENT_ID.substring(0, 20)}...` : 'NOT SET');
console.log('LinkedIn Client Secret exists:', !!LINKEDIN_CLIENT_SECRET);
console.log('===========================================');

// Validate and configure Google OAuth
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: "http://localhost:5000/auth/google/callback"
    },
    async (accessToken: string, refreshToken: string, profile: any, done: any) => {
        try {
            let user = await User.findOne({ googleId: profile.id });

            if (!user) {
                user = await User.findOne({ email: profile.emails?.[0].value });
                if (user) {
                    user.googleId = profile.id;
                    user.provider = 'google';
                    if (!user.profilePicture) user.profilePicture = profile.photos?.[0].value;
                    await user.save();
                } else {
                    user = await User.create({
                        name: profile.displayName,
                        email: profile.emails?.[0].value,
                        googleId: profile.id,
                        provider: 'google',
                        profilePicture: profile.photos?.[0].value
                    });
                }
            }
            return done(null, user);
        } catch (err) {
            return done(err, undefined);
        }
    }));
    console.log('✅ Google OAuth strategy configured');
} else {
    console.error('❌ Google OAuth credentials NOT configured!');
    console.error('Please add to server/.env file:');
    console.error('GOOGLE_CLIENT_ID=your_google_client_id');
    console.error('GOOGLE_CLIENT_SECRET=your_google_client_secret');
}

// Configure LinkedIn OAuth
if (LINKEDIN_CLIENT_ID && LINKEDIN_CLIENT_SECRET) {
    passport.use(new LinkedInStrategy({
        clientID: LINKEDIN_CLIENT_ID,
        clientSecret: LINKEDIN_CLIENT_SECRET,
        callbackURL: "http://localhost:5000/auth/linkedin/callback",
        scope: ['r_emailaddress', 'r_liteprofile'],
    },
    async (accessToken: string, refreshToken: string, profile: any, done: any) => {
        try {
            let user = await User.findOne({ linkedinId: profile.id });

            if (!user) {
                user = await User.findOne({ email: profile.emails?.[0].value });
                if (user) {
                    user.linkedinId = profile.id;
                    user.provider = 'linkedin';
                    if (!user.profilePicture) user.profilePicture = profile.photos?.[0].value;
                    await user.save();
                } else {
                    user = await User.create({
                        name: profile.displayName,
                        email: profile.emails?.[0].value,
                        linkedinId: profile.id,
                        provider: 'linkedin',
                        profilePicture: profile.photos?.[0].value
                    });
                }
            }
            return done(null, user);
        } catch (err) {
            return done(err, undefined);
        }
    }));
    console.log('✅ LinkedIn OAuth strategy configured');
} else {
    console.error('❌ LinkedIn OAuth credentials NOT configured!');
    console.error('Please add to server/.env file:');
    console.error('LINKEDIN_CLIENT_ID=your_linkedin_client_id');
    console.error('LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret');
}

passport.serializeUser((user: any, done) => {
    done(null, user._id);
});

passport.deserializeUser(async (id: string, done: any) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// Export the configured passport instance
export { passport };
