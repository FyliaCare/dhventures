# Deployment Guide for Render + Neon

This guide walks you through deploying the DH Ventures e-commerce platform on Render (hosting) and Neon (PostgreSQL).

## Prerequisites

- [Render Account](https://render.com)
- [Neon Account](https://neon.tech)
- [GitHub Account](https://github.com) (for automatic deployments)
- Stripe Account (for payments)

---

## Part 1: Neon Database Setup

### 1. Create Neon Project

1. Go to [Neon Console](https://console.neon.tech)
2. Click **"New Project"**
3. Configure:
   - **Project Name**: `dhventures`
   - **Region**: Select closest to your users (e.g., US East)
   - **PostgreSQL Version**: 16 (latest)
4. Click **"Create Project"**

### 2. Get Database Connection String

After project creation, you'll see your connection string:

```
postgresql://[user]:[password]@[host]/[database]?sslmode=require
```

**Save this connection string** - you'll need it for Render.

Example:
```
postgresql://dhventures_owner:abc123xyz@ep-cool-mountain-123456.us-east-2.aws.neon.tech/dhventures?sslmode=require
```

### 3. Configure Database

In the Neon console:
- Go to **SQL Editor**
- Run initial schema setup (optional - TypeORM will auto-sync in production first time)

---

## Part 2: Render Deployment

### Option A: Deploy via render.yaml (Recommended)

1. **Push Code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - ready for deployment"
   git remote add origin https://github.com/yourusername/dhventures.git
   git push -u origin main
   ```

2. **Connect to Render**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click **"New +"** → **"Blueprint"**
   - Connect your GitHub repository
   - Render will detect `render.yaml` automatically

3. **Configure Environment Variables**

   Render will prompt you to set these variables:

   **For API Gateway:**
   - `STRIPE_SECRET_KEY` - Your Stripe secret key
   - `STRIPE_WEBHOOK_SECRET` - Your Stripe webhook secret
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Your Stripe public key
   - `NEXT_PUBLIC_GA_TRACKING_ID` - Google Analytics ID (optional)

   **Database variables are auto-populated from Neon connection string:**
   - `DB_HOST`
   - `DB_PORT`
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `DB_DATABASE`

4. **Apply Blueprint**
   - Review the configuration
   - Click **"Apply"**
   - Render will create 2 services:
     - `dhventures-api` (Backend API)
     - `dhventures-storefront` (Frontend)
   - Initial deployment takes ~5-10 minutes

### Option B: Manual Deployment

#### Deploy API Gateway

1. Go to Render Dashboard
2. Click **"New +"** → **"Web Service"**
3. Connect GitHub repository
4. Configure:
   - **Name**: `dhventures-api`
   - **Environment**: `Node`
   - **Build Command**: `npm ci && npm run build:api`
   - **Start Command**: `npm run start:api`
   - **Plan**: Free or Starter

5. **Environment Variables**:
   ```
   NODE_ENV=production
   PORT=8080
   DB_TYPE=postgres
   DB_HOST=[your-neon-host]
   DB_PORT=5432
   DB_USERNAME=[your-neon-user]
   DB_PASSWORD=[your-neon-password]
   DB_DATABASE=dhventures
   DB_SYNCHRONIZE=false
   JWT_SECRET=[generate-random-string]
   STRIPE_SECRET_KEY=[your-stripe-key]
   CORS_ORIGINS=https://dhventures-storefront.onrender.com
   ```

#### Deploy Storefront

1. Click **"New +"** → **"Web Service"**
2. Connect same repository
3. Configure:
   - **Name**: `dhventures-storefront`
   - **Environment**: `Node`
   - **Build Command**: `npm ci && npm run build:storefront`
   - **Start Command**: `npm run start:storefront`

4. **Environment Variables**:
   ```
   NODE_ENV=production
   PORT=3000
   NEXT_PUBLIC_API_URL=https://dhventures-api.onrender.com
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=[your-stripe-public-key]
   NEXTAUTH_URL=https://dhventures-storefront.onrender.com
   NEXTAUTH_SECRET=[generate-random-string]
   ```

---

## Part 3: Database Migration

### First Deployment (Auto-sync)

For the first deployment, set in API Gateway environment:
```
DB_SYNCHRONIZE=true
```

This will auto-create tables. After successful deployment, **change back to**:
```
DB_SYNCHRONIZE=false
```

### Using TypeORM Migrations (Production Best Practice)

1. **Create Migration** (locally):
   ```bash
   cd services/api-gateway
   npm run migration:generate -- -n InitialSchema
   ```

2. **Run Migration** (on Render):
   - Add to API build command:
   ```
   npm ci && npm run build:api && npm run migration:run
   ```

---

## Part 4: Post-Deployment Configuration

### 1. Configure CORS

Update in Render environment variables:
```
CORS_ORIGINS=https://your-custom-domain.com,https://dhventures-storefront.onrender.com
```

### 2. Setup Stripe Webhooks

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click **"Add endpoint"**
3. Set endpoint URL:
   ```
   https://dhventures-api.onrender.com/webhooks/stripe
   ```
4. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `checkout.session.completed`
5. Copy the **Signing Secret**
6. Add to Render environment variable: `STRIPE_WEBHOOK_SECRET`

### 3. Custom Domain (Optional)

#### For Storefront:
1. In Render service settings, click **"Custom Domain"**
2. Add your domain: `www.dhventures.com`
3. Add DNS records to your domain provider:
   ```
   Type: CNAME
   Name: www
   Value: dhventures-storefront.onrender.com
   ```

#### For API:
1. Add: `api.dhventures.com`
2. DNS record:
   ```
   Type: CNAME
   Name: api
   Value: dhventures-api.onrender.com
   ```

### 4. Update Environment Variables with Custom Domains

**API Gateway:**
```
CORS_ORIGINS=https://www.dhventures.com,https://dhventures.com
```

**Storefront:**
```
NEXT_PUBLIC_API_URL=https://api.dhventures.com
NEXTAUTH_URL=https://www.dhventures.com
```

---

## Part 5: Monitoring & Health Checks

### Health Check Endpoints

- **API**: `https://dhventures-api.onrender.com/health`
- **Storefront**: `https://dhventures-storefront.onrender.com/`

### Render Features

- **Auto-deploy**: Pushes to `main` branch trigger automatic deployments
- **Logs**: View real-time logs in Render dashboard
- **Metrics**: Monitor CPU, memory, and response times
- **Notifications**: Set up Slack/email alerts for deployment failures

---

## Part 6: Environment Variables Reference

### Required for API Gateway

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `8080` |
| `DB_TYPE` | Database type | `postgres` |
| `DB_HOST` | Neon database host | `ep-*.neon.tech` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database user | `dhventures_owner` |
| `DB_PASSWORD` | Database password | `***` |
| `DB_DATABASE` | Database name | `dhventures` |
| `JWT_SECRET` | JWT signing secret | Auto-generated by Render |
| `STRIPE_SECRET_KEY` | Stripe secret key | `sk_live_***` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | `whsec_***` |
| `CORS_ORIGINS` | Allowed origins | `https://yourdomain.com` |

### Required for Storefront

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `3000` |
| `NEXT_PUBLIC_API_URL` | API base URL | `https://api.yourdomain.com` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe public key | `pk_live_***` |
| `NEXTAUTH_URL` | Site URL | `https://yourdomain.com` |
| `NEXTAUTH_SECRET` | NextAuth secret | Auto-generated |
| `NEXT_PUBLIC_GA_TRACKING_ID` | Google Analytics | `G-XXXXXXXXXX` (optional) |

---

## Troubleshooting

### Build Fails

**Error**: `Cannot find module`
- **Fix**: Check `package.json` has all dependencies
- Run locally: `npm ci && npm run build:api`

**Error**: `Workspace not found`
- **Fix**: Ensure turbo.json is present in root
- Check workspaces array in root package.json

### Database Connection Issues

**Error**: `Connection refused`
- **Fix**: Check Neon database is active
- Verify DB_HOST includes full Neon hostname
- Ensure `?sslmode=require` is in connection string

**Error**: `Authentication failed`
- **Fix**: Double-check DB_USERNAME and DB_PASSWORD
- Copy exact values from Neon console

### Runtime Errors

**Error**: `CORS error`
- **Fix**: Add storefront URL to `CORS_ORIGINS`
- Format: `https://domain1.com,https://domain2.com` (no spaces)

**Error**: `Stripe webhook verification failed`
- **Fix**: Update `STRIPE_WEBHOOK_SECRET` with exact value from Stripe
- Ensure webhook endpoint matches: `/webhooks/stripe`

---

## Scaling Considerations

### Free Tier Limitations
- **Render Free**: 
  - Services spin down after 15 min inactivity
  - First request after sleep takes ~30s
  - 750 hours/month
- **Neon Free**:
  - 512 MB storage
  - 1 database
  - Compute auto-suspends after 5 min

### Upgrading

**Render Starter Plan ($7/month per service)**:
- No spin down
- 512 MB RAM
- Faster builds

**Render Standard Plan ($25/month per service)**:
- 2 GB RAM
- Auto-scaling
- Better performance

**Neon Launch Plan ($19/month)**:
- 10 GB storage
- Better compute
- Multiple databases

---

## CI/CD Pipeline

### Automatic Deployments

Render auto-deploys when you push to GitHub:

```bash
# Make changes
git add .
git commit -m "Update feature"
git push origin main

# Render automatically:
# 1. Detects push
# 2. Runs build
# 3. Deploys if successful
# 4. Sends notification
```

### Manual Deployment

In Render dashboard:
1. Select service
2. Click **"Manual Deploy"**
3. Choose branch
4. Click **"Deploy"**

---

## Security Checklist

- [ ] All secrets in environment variables (not in code)
- [ ] `DB_SYNCHRONIZE=false` in production
- [ ] `DB_LOGGING=false` in production
- [ ] CORS configured with specific origins
- [ ] Stripe webhooks signature verification enabled
- [ ] HTTPS enabled (automatic on Render)
- [ ] JWT secrets are strong random strings
- [ ] Database has strong password
- [ ] Regular database backups enabled (Neon automatic)

---

## Support Resources

- **Render Docs**: https://render.com/docs
- **Neon Docs**: https://neon.tech/docs/introduction
- **Render Community**: https://community.render.com
- **Neon Discord**: https://discord.gg/neon

---

## Quick Command Reference

```bash
# Local development
npm run dev

# Build for production
npm run build:api
npm run build:storefront

# Test production build locally
npm run start:api
npm run start:storefront

# Database migrations
cd services/api-gateway
npm run migration:generate -- -n MigrationName
npm run migration:run

# Check logs (on Render)
# Go to service → Logs tab

# Force redeploy
# Dashboard → Service → Manual Deploy
```

---

## Next Steps

1. ✅ Deploy to Render + Neon
2. ⚙️ Configure custom domain
3. 📊 Setup monitoring (e.g., Sentry for errors)
4. 🔒 Enable 2FA on Render and Neon accounts
5. 📧 Setup email service (SendGrid, Mailgun)
6. 🔔 Configure Slack notifications for deployments
7. 📈 Setup analytics (Google Analytics already configured)
8. 🧪 Add end-to-end tests (Playwright, Cypress)

**Your platform is now live!** 🚀
