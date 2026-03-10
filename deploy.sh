#!/bin/bash

# Deployment script for AWS ECS Static Site
# This script builds the application and deploys it to your AWS infrastructure

set -e  # Exit on any error

echo "🚀 Starting deployment process..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}Error: .env file not found!${NC}"
    echo "Please create .env with your environment variables"
    exit 1
fi

# Load environment variables
echo -e "${YELLOW}Loading environment variables from .env...${NC}"
export $(cat .env | grep -v '^#' | xargs)

# Verify required variables
REQUIRED_VARS=(
    "VITE_API_BASE_URL"
    "VITE_API_BASE_URL_2"
    "VITE_COGNITO_USER_POOL_ID"
    "VITE_COGNITO_APP_CLIENT_ID"
    "VITE_COGNITO_REGION"
)

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo -e "${RED}Error: $var is not set in .env.production${NC}"
        exit 1
    fi
done

echo -e "${GREEN}✓ All required environment variables are set${NC}"

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm install --legacy-peer-deps

# Build the application
echo -e "${YELLOW}Building application...${NC}"
npm run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Build completed successfully${NC}"
else
    echo -e "${RED}✗ Build failed${NC}"
    exit 1
fi

# Verify build output
if [ ! -d "build" ]; then
    echo -e "${RED}Error: build directory not found after build${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build folder ready for deployment${NC}"

# Optional: Upload to S3
# Uncomment and configure if using S3
# S3_BUCKET="your-bucket-name"
# echo -e "${YELLOW}Uploading to S3...${NC}"
# aws s3 sync ./build s3://$S3_BUCKET --delete
# echo -e "${GREEN}✓ Uploaded to S3${NC}"

# Optional: Invalidate CloudFront cache
# Uncomment and configure if using CloudFront
# DISTRIBUTION_ID="YOUR_DISTRIBUTION_ID"
# echo -e "${YELLOW}Invalidating CloudFront cache...${NC}"
# aws cloudfront create-invalidation \
#   --distribution-id $DISTRIBUTION_ID \
#   --paths "/*"
# echo -e "${GREEN}✓ CloudFront cache invalidated${NC}"

echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo ""
echo "Next steps:"
echo "1. Upload the 'build' folder to your ECS deployment location"
echo "2. Ensure your web server (nginx/Apache) is configured to serve from this folder"
echo "3. Verify HTTPS is properly configured"
