# PowerShell script for setting up LocalStack and DynamoDB local
# Assumes aws cli is installed and LocalStack and DynamoDB local are running.

Write-Host "Setting AWS environment variables for LocalStack"

$env:AWS_ACCESS_KEY_ID = "ASIA6ODU46327OBCXPSL"
$env:AWS_SECRET_ACCESS_KEY = "e9upIgZgrLNKOX4QGjeqcBthUkKe+M3pP8SKOGJv"
$env:AWS_SESSION_TOKEN = "test"
$env:AWS_DEFAULT_REGION = "us-east-1"
Write-Host "AWS_ACCESS_KEY_ID=$($env:AWS_ACCESS_KEY_ID)"
Write-Host "AWS_SECRET_ACCESS_KEY=$($env:AWS_SECRET_ACCESS_KEY)"
Write-Host "AWS_SESSION_TOKEN=$($env:AWS_SESSION_TOKEN)"
Write-Host "AWS_DEFAULT_REGION=$($env:AWS_DEFAULT_REGION)"

# Wait for LocalStack S3 to be ready
Write-Host 'Waiting for LocalStack S3...'
do {
    Start-Sleep -Seconds 5
    $health = try { Invoke-RestMethod -Uri http://localhost:4566/_localstack/health -UseBasicParsing } catch { $null }
    $s3Status = $health.services.s3
} while ($s3Status -ne 'running' -and $s3Status -ne 'available')
Write-Host 'LocalStack S3 Ready'

# Create our S3 bucket with LocalStack
Write-Host "Creating LocalStack S3 bucket: fragments"
aws --endpoint-url=http://localhost:4566 s3api create-bucket --bucket fragments

# Setup DynamoDB Table with dynamodb-local
Write-Host "Creating DynamoDB-Local DynamoDB table: fragments"
aws --endpoint-url=http://localhost:8000 dynamodb create-table `
    --table-name fragments `
    --attribute-definitions AttributeName=ownerId,AttributeType=S AttributeName=id,AttributeType=S `
    --key-schema AttributeName=ownerId,KeyType=HASH AttributeName=id,KeyType=RANGE `
    --provisioned-throughput ReadCapacityUnits=10,WriteCapacityUnits=5

# Wait until the Fragments table exists in dynamodb-local
aws --endpoint-url=http://localhost:8000 dynamodb wait table-exists --table-name fragments