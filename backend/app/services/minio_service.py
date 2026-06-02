import boto3
from botocore.exceptions import ClientError
from app.core.config import settings

class MinioService:
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            endpoint_url=settings.MINIO_URL,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        self.bucket = settings.S3_BUCKET
        self._ensure_bucket_exists()
        
    def _ensure_bucket_exists(self):
        try:
            self.s3_client.head_bucket(Bucket=self.bucket)
        except ClientError:
            self.s3_client.create_bucket(Bucket=self.bucket)

    def upload_file_bytes(self, file_bytes: bytes, object_name: str, content_type: str = "application/pdf") -> str:
        """Uploads bytes to MinIO and returns the object path."""
        self.s3_client.put_object(
            Bucket=self.bucket,
            Key=object_name,
            Body=file_bytes,
            ContentType=content_type
        )
        return f"{settings.MINIO_URL}/{self.bucket}/{object_name}"
        
    def get_presigned_url(self, object_name: str, expiration=3600) -> str:
        """Generate a presigned URL to share an S3 object"""
        response = self.s3_client.generate_presigned_url('get_object',
                                                    Params={'Bucket': self.bucket,
                                                            'Key': object_name},
                                                    ExpiresIn=expiration)
        return response

minio_service = MinioService()
