from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "agency_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

celery_app.conf.task_routes = {
    "app.tasks.scraper_tasks.*": {"queue": "scraper_queue"},
    "app.tasks.ai_tasks.*": {"queue": "ai_queue"},
}

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)
