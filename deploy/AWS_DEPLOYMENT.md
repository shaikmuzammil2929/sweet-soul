# Sweet Souls Matrimony — AWS EC2, S3 & IAM Production Guide

## 1. EC2 Setup (Ubuntu / Amazon Linux)
1. Install Node.js 22+, Nginx, and PM2 (`npm install -g pm2`).
2. Clone repository and install dependencies:
   ```bash
   npm ci
   npm run build
   ```
3. Configure `.env` on EC2 (never commit `.env` to GitHub).
4. Start backend with PM2:
   ```bash
   pm2 start deploy/ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
5. Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/sweetsoul` and enable HTTPS via Certbot (`sudo certbot --nginx`).

## 2. S3 Bucket (`sweetsoul` in `ap-south-2`)
- Profile avatars are uploaded to `s3://sweetsoul/avatars/...` with MIME (`image/jpeg`, `image/png`, `image/webp`) and size (`<= 5 MB`) validation.

## 3. Least-Privilege IAM Policy (Attach to EC2 Instance Role)
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SweetSoulS3AvatarAccess",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::sweetsoul/avatars/*"
    }
  ]
}
```
